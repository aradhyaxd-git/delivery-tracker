// src/domains/webhooks/webhooks.service.ts — full replacement
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";
import { encryptSecret, decryptSecret } from "@/utils/crypto";
import { WebhookEventType, WebhookSubscriptionStatus, WebhookDeliveryStatus } from "@prisma/client";

export async function createSubscription(ownerId: string, url: string, eventTypes: WebhookEventType[]) {
  const secret = crypto.randomBytes(32).toString("hex");

  const subscription = await prisma.webhookSubscription.create({
    data: { ownerId, url, secretEncrypted: encryptSecret(secret), eventTypes, status: WebhookSubscriptionStatus.ACTIVE },
  });

  // Secret is shown exactly once at creation time — caller must store it to verify signatures.
  const { secretEncrypted, ...safe } = subscription;
  void secretEncrypted;
  return { ...safe, secret };
}

export async function listSubscriptions(ownerId: string) {
  const subs = await prisma.webhookSubscription.findMany({ where: { ownerId } });
  return subs.map(({ secretEncrypted, ...safe }) => safe); // never return the encrypted blob over the wire
}

export async function deleteSubscription(id: string, ownerId: string) {
  const sub = await prisma.webhookSubscription.findUnique({ where: { id } });
  if (!sub || sub.ownerId !== ownerId) throw new AppError(404, "Webhook subscription not found");
  // "Disabling stops new deliveries but does not delete the historical log" — disable, not hard-delete.
  return prisma.webhookSubscription.update({ where: { id }, data: { status: WebhookSubscriptionStatus.DISABLED } });
}

export async function listDeliveries(subscriptionId: string, ownerId: string) {
  const sub = await prisma.webhookSubscription.findUnique({ where: { id: subscriptionId } });
  if (!sub || sub.ownerId !== ownerId) throw new AppError(404, "Webhook subscription not found");
  return prisma.webhookDelivery.findMany({ where: { subscriptionId }, orderBy: { createdAt: "desc" } });
}

function sign(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

/** BR-018/BR-019: HMAC-signed, append-only delivery log, single retry on non-2xx. */
export async function dispatchWebhookEvent(
  eventType: WebhookEventType,
  orderId: string,
  payload: Record<string, unknown>
) {
  const subscriptions = await prisma.webhookSubscription.findMany({
    where: { status: WebhookSubscriptionStatus.ACTIVE, eventTypes: { has: eventType } },
  });

  for (const sub of subscriptions) {
    const secret = decryptSecret(sub.secretEncrypted);
    await deliverWithRetry(sub.id, sub.url, secret, eventType, orderId, payload);
  }
}

async function deliverWithRetry(
  subscriptionId: string,
  url: string,
  secret: string,
  eventType: WebhookEventType,
  orderId: string,
  payload: Record<string, unknown>
) {
  const body = JSON.stringify({ eventType, payload, timestamp: new Date().toISOString() });
  const signature = sign(body, secret);

  let attempt = 1;
  let status = await attemptDelivery(url, body, signature);

  if (status !== WebhookDeliveryStatus.SENT) {
    attempt = 2;
    status = await attemptDelivery(url, body, signature);
  }

  await prisma.webhookDelivery.create({
    data: {
      subscriptionId,
      orderId,
      eventType,
      payload: payload as object,
      attempt,
      status,
      deliveredAt: status === WebhookDeliveryStatus.SENT ? new Date() : null,
    },
  });
}

async function attemptDelivery(url: string, body: string, signature: string): Promise<WebhookDeliveryStatus> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Webhook-Signature": signature },
      body,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return res.ok ? WebhookDeliveryStatus.SENT : WebhookDeliveryStatus.FAILED;
  } catch {
    return WebhookDeliveryStatus.FAILED;
  }
}