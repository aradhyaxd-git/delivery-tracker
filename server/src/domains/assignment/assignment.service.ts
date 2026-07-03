// src/domains/assignment/assignment.service.ts
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";
import { transitionStatus } from "@/domains/lifecycle/lifecycle.service";
import { AvailabilityStatus, OrderStatus, Role } from "@prisma/client";

const TERMINAL_STATUSES: OrderStatus[] = [OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.FAILED];

/**
 * BR-006: only AVAILABLE agents in the matching pickup zone are eligible.
 * Policy: fewest active (non-terminal) orders wins; tie-break by earliest createdAt.
 */
async function findEligibleAgentsWithLoad(zoneId: string) {
  const agents = await prisma.agent.findMany({
    where: { zoneId, availabilityStatus: AvailabilityStatus.AVAILABLE },
    include: { user: true },
  });

  const withLoad = await Promise.all(
    agents.map(async (agent) => {
      const activeOrders = await prisma.assignment.count({
        where: {
          agentId: agent.id,
          isActive: true,
          order: { status: { notIn: TERMINAL_STATUSES } },
        },
      });
      return { agent, activeOrders };
    })
  );

  return withLoad.sort((a, b) => {
    if (a.activeOrders !== b.activeOrders) return a.activeOrders - b.activeOrders;
    return a.agent.createdAt.getTime() - b.agent.createdAt.getTime();
  });
}

async function pickAgentForOrder(order: { id: string; pickupZoneId: string }) {
  const ranked = await findEligibleAgentsWithLoad(order.pickupZoneId);
  if (ranked.length === 0) {
    throw new AppError(422, "No eligible agents available in the pickup zone");
  }
  const winner = ranked[0];
  const zone = await prisma.zone.findUnique({ where: { id: order.pickupZoneId } });
  const reason = `Same zone (${zone?.name ?? order.pickupZoneId}), fewest active orders (${winner.activeOrders})`;
  return { agent: winner.agent, reason };
}

async function createAssignmentAndTransition(
  orderId: string,
  agentId: string,
  reason: string,
  assignedBy: string | null,
  actorId: string
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "Order not found");

  await prisma.$transaction(async (tx) => {
    // Deactivate any previous active assignment for this order (reassignment case).
    await tx.assignment.updateMany({ where: { orderId, isActive: true }, data: { isActive: false } });
    await tx.assignment.create({
      data: { orderId, agentId, assignedBy, reason, isActive: true },
    });
  });

  const nextStatus = order.status === OrderStatus.RESCHEDULED ? OrderStatus.ASSIGNED : OrderStatus.ASSIGNED;
  return transitionStatus({
    order,
    newStatus: nextStatus,
    actorId,
    remarks: reason,
  });
}

export async function autoAssign(orderId: string, actorId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "Order not found");

  const { agent, reason } = await pickAgentForOrder(order);
  return createAssignmentAndTransition(orderId, agent.id, reason, actorId, actorId);
}

export async function manualAssign(orderId: string, agentId: string, actorId: string) {
  const agent = await prisma.agent.findUnique({ where: { id: agentId } });
  if (!agent) throw new AppError(404, "Agent not found");
  if (agent.availabilityStatus !== AvailabilityStatus.AVAILABLE) {
    throw new AppError(422, "Selected agent is not currently AVAILABLE");
  }
  const reason = `Manually assigned by admin`;
  return createAssignmentAndTransition(orderId, agentId, reason, actorId, actorId);
}

export async function reassign(orderId: string, agentId: string | undefined, actorId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "Order not found");

  if (agentId) {
    return manualAssign(orderId, agentId, actorId);
  }
  const { agent, reason } = await pickAgentForOrder(order);
  return createAssignmentAndTransition(orderId, agent.id, `Reassigned: ${reason}`, actorId, actorId);
}

export async function listAgents(filters: { zone?: string; availability?: AvailabilityStatus }) {
  return prisma.agent.findMany({
    where: { zoneId: filters.zone, availabilityStatus: filters.availability },
    include: { user: { select: { id: true, name: true, email: true } }, zone: true },
  });
}

export async function toggleAvailability(userId: string, status: AvailabilityStatus) {
  const agent = await prisma.agent.findUnique({ where: { userId } });
  if (!agent) throw new AppError(404, "Agent profile not found for this user");
  return prisma.agent.update({ where: { id: agent.id }, data: { availabilityStatus: status } });
}

export async function myOrders(userId: string) {
  const agent = await prisma.agent.findUnique({ where: { userId } });
  if (!agent) throw new AppError(404, "Agent profile not found for this user");
  return prisma.order.findMany({
    where: { assignments: { some: { agentId: agent.id, isActive: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export { TERMINAL_STATUSES };