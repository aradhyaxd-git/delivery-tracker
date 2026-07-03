// src/domains/orders/reschedule.service.ts
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";
import { transitionStatus } from "@/domains/lifecycle/lifecycle.service";
import { OrderStatus, Role } from "@prisma/client";

/**
 * BR-010: on Failed delivery, customer picks a reschedule date, order returns to an
 * assignable state, and the original Failed tracking event remains untouched (immutable).
 */
export async function rescheduleOrder(
  orderId: string,
  newDateIso: string,
  actor: { id: string; role: Role }
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "Order not found");

  if (actor.role === Role.CUSTOMER && order.customerId !== actor.id) {
    throw new AppError(403, "You do not have access to this order");
  }
  if (order.status !== OrderStatus.FAILED) {
    throw new AppError(409, "Only a FAILED order can be rescheduled");
  }

  const previousAssignment = await prisma.assignment.findFirst({
    where: { orderId: order.id, isActive: true },
  });

  await prisma.reschedule.create({
    data: {
      orderId: order.id,
      requestedDate: new Date(newDateIso),
      requestedBy: actor.id,
      previousAssignmentId: previousAssignment?.id,
    },
  });

  // FAILED -> RESCHEDULED -> ASSIGNED happens as two transitions so each gets its own
  // tracking event, per BR-009 ("every status change creates exactly one tracking event").
  await transitionStatus({
    order,
    newStatus: OrderStatus.RESCHEDULED,
    actorId: actor.id,
    remarks: `Customer requested reschedule to ${newDateIso}`,
  });

  const reloaded = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });

  // Re-run the auto-assign policy for a fresh agent (could land on the same one).
  const { autoAssign } = await import("@/domains/assignment/assignment.service");
  return autoAssign(reloaded.id, actor.id);
}