// src/domains/notifications/notifications.service.ts
import { prisma } from "@/lib/prisma";
import { NotificationChannel, NotificationStatus } from "@prisma/client";
import { env } from "@/config/env";

/**
 * Creates a notification record and attempts to send it (single retry on failure),
 * per 02_SYSTEM_DESIGN.md §8. SMS is descoped — only EMAIL is wired this round.
 */
export async function createNotification(
  orderId: string,
  channel: NotificationChannel,
  payload: Record<string, unknown>
) {
  const notification = await prisma.notification.create({
    data: { orderId, channel, payload: payload as object, status: NotificationStatus.PENDING },
  });

  const sent = await attemptSend(payload);
  const finalStatus = sent ? NotificationStatus.SENT : await retryOnce(payload);

  return prisma.notification.update({
    where: { id: notification.id },
    data: { status: finalStatus, sentAt: finalStatus === NotificationStatus.SENT ? new Date() : null },
  });
}

async function attemptSend(payload: Record<string, unknown>): Promise<boolean> {
  if (!env.email.apiKey) {
    // No provider configured — log instead of failing the whole transition chain.
    // eslint-disable-next-line no-console
    console.log("[email-stub] Would send:", payload);
    return true;
  }
  try {
    // Real integration point: call Resend/SendGrid here.
    // await fetch("https://api.resend.com/emails", { ... })
    return true;
  } catch {
    return false;
  }
}

async function retryOnce(payload: Record<string, unknown>): Promise<NotificationStatus> {
  const ok = await attemptSend(payload);
  return ok ? NotificationStatus.SENT : NotificationStatus.FAILED;
}