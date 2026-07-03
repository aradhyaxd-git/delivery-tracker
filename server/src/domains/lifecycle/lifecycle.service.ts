// src/domains/lifecycle/lifecycle.service.ts
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";
import { isValidTransition } from "./lifecycle.constants";
import { Order, OrderStatus } from "@prisma/client";
import { createNotification } from "@/domains/notifications/notifications.service";
import { dispatchWebhookEvent } from "@/domains/webhooks/webhooks.service";
import { generateInvoiceForOrder } from "@/domains/billing/billing.service";
import { collectCodPayment } from "@/domains/billing/billing.service";

interface TransitionInput {
  order: Order;
  newStatus: OrderStatus;
  actorId: string;
  remarks?: string;
  metadata?: Record<string, unknown>;
  override?: boolean;
  collectionAmount?: number;
}

/**
 * Single entry point for every order status change (BR-009: exactly one tracking
 * event per transition; BR-007: DELIVERED is terminal).
 */
export async function transitionStatus(input: TransitionInput) {
  const { order, newStatus, actorId, remarks, metadata, override, collectionAmount } = input;

  if (order.status === OrderStatus.DELIVERED) {
    throw new AppError(409, "A Delivered order can never transition to any other status");
  }

  const legal = isValidTransition(order.status, newStatus);
  if (!legal && !override) {
    throw new AppError(
      409,
      `Illegal transition: ${order.status} -> ${newStatus}. Use Admin override with a reason if intentional.`
    );
  }
  if (override && !remarks) {
    throw new AppError(400, "Admin override requires remarks (used as the audit reason)");
  }

  const updated = await prisma.$transaction(async (tx) => {
    const order2 = await tx.order.update({ where: { id: order.id }, data: { status: newStatus } });

    await tx.trackingEvent.create({
      data: {
        orderId: order.id,
        status: newStatus,
        actorId,
        remarks: override ? `[ADMIN OVERRIDE] ${remarks}` : remarks,
        metadata: metadata as object | undefined,
      },
    });

    return order2;
  });

  // Side effects — fire after the core transaction commits.
  await createNotification(order.id, "EMAIL", {
    event: "ORDER_STATUS_CHANGED",
    status: newStatus,
    trackingNumber: order.trackingNumber,
  });

  await dispatchWebhookEvent("ORDER_STATUS_CHANGED", order.id, {
    orderId: order.id,
    trackingNumber: order.trackingNumber,
    previousStatus: order.status,
    newStatus,
  });

  if (newStatus === OrderStatus.DELIVERED) {
    if (order.paymentType === "COD" && collectionAmount) {
      await collectCodPayment(order.id, collectionAmount, actorId);
    }
    // BR-011: every DELIVERED order has exactly one invoice — generateInvoiceForOrder is idempotent.
    await generateInvoiceForOrder(order.id);
  }

  return updated;
}