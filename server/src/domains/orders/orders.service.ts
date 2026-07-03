// src/domains/orders/orders.service.ts
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";
import { runPricingPipeline } from "@/domains/pricing/pricing.service";
import { generateTrackingNumber } from "@/utils/tracking-number";
import { transitionStatus } from "@/domains/lifecycle/lifecycle.service";
import { Role, OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import { z } from "zod";
import { createOrderSchema, listOrdersQuerySchema } from "./orders.schemas";

type CreateOrderInput = z.infer<typeof createOrderSchema>;

export async function createOrder(input: CreateOrderInput, actor: { id: string; role: Role }) {
  // Admin can create on behalf of any customer; Customer can only create their own.
  const customerId = input.customerId && actor.role === Role.ADMIN ? input.customerId : actor.id;

  if (actor.role === Role.CUSTOMER && input.customerId && input.customerId !== actor.id) {
    throw new AppError(403, "Customers may only create orders for themselves");
  }

  const customer = await prisma.user.findUnique({ where: { id: customerId } });
  if (!customer || customer.role !== Role.CUSTOMER) {
    throw new AppError(404, "Target customer not found");
  }

  // Re-run the same deterministic pipeline used for /pricing/quote — this is what gets frozen
  // onto the order (BR-004: changing config/rate cards later never affects this order).
  const snapshot = await runPricingPipeline({
    pickupPincode: input.pickupPincode,
    dropPincode: input.dropPincode,
    lengthCm: input.lengthCm,
    breadthCm: input.breadthCm,
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    orderType: input.orderType,
    paymentType: input.paymentType,
  });

  const order = await prisma.$transaction(async (tx) => {
    const pickupAddress = await tx.address.create({
      data: { customerId, line1: input.pickupAddress.line1, line2: input.pickupAddress.line2, pincode: input.pickupPincode },
    });
    const dropAddress = await tx.address.create({
      data: { customerId, line1: input.dropAddress.line1, line2: input.dropAddress.line2, pincode: input.dropPincode },
    });

    const created = await tx.order.create({
      data: {
        trackingNumber: generateTrackingNumber(),
        customerId,
        pickupAddressId: pickupAddress.id,
        dropAddressId: dropAddress.id,
        pickupZoneId: snapshot.pickupZoneId,
        dropZoneId: snapshot.dropZoneId,
        orderType: input.orderType,
        paymentType: input.paymentType,
        buyerGstin: input.buyerGstin ?? null,   // <-- added
        lengthCm: input.lengthCm,
        breadthCm: input.breadthCm,
        heightCm: input.heightCm,
        actualWeightKg: input.weightKg,
        pricingSnapshot: snapshot as unknown as object,
        status: OrderStatus.CREATED,
        createdBy: actor.id,
      },
    });

    // Initial Payment ledger row per 02_SYSTEM_DESIGN.md §4.5.
    await tx.payment.create({
      data: {
        orderId: created.id,
        amount: snapshot.breakdown.total,
        method: input.paymentType,
        status: input.paymentType === PaymentMethod.PREPAID ? PaymentStatus.COMPLETED : PaymentStatus.PENDING,
      },
    });

    return created;
  });

  return order;
}

export async function listOrders(
  query: z.infer<typeof listOrdersQuerySchema>,
  actor: { id: string; role: Role }
) {
  const where: Record<string, unknown> = {};

  if (actor.role === Role.CUSTOMER) {
    where.customerId = actor.id;
  } else if (actor.role === Role.AGENT) {
    const agent = await prisma.agent.findUnique({ where: { userId: actor.id } });
    if (!agent) return [];
    where.assignments = { some: { agentId: agent.id, isActive: true } };
  }
  // Admin: no extra filter, sees everything.

  if (query.status) where.status = query.status;
  if (query.zone) where.pickupZoneId = query.zone;
  if (query.agentId) {
    where.assignments = { some: { agentId: query.agentId, isActive: true } };
  }

  return prisma.order.findMany({ where, orderBy: { createdAt: "desc" } });
}

export async function getOrder(orderId: string, actor: { id: string; role: Role }) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "Order not found");
  await assertOrderAccess(order, actor);
  return order;
}

export async function getTracking(orderId: string, actor: { id: string; role: Role }) {
  const order = await getOrder(orderId, actor);
  return prisma.trackingEvent.findMany({
    where: { orderId: order.id },
    orderBy: { timestamp: "asc" },
  });
}

export async function updateOrderStatus(
  orderId: string,
  input: {
    newStatus: OrderStatus;
    remarks?: string;
    metadata?: Record<string, unknown>;
    collectionAmount?: number;
    override?: boolean;
  },
  actor: { id: string; role: Role }
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "Order not found");

  if (actor.role === Role.AGENT) {
    const agent = await prisma.agent.findUnique({ where: { userId: actor.id } });
    const activeAssignment = agent
      ? await prisma.assignment.findFirst({ where: { orderId: order.id, agentId: agent.id, isActive: true } })
      : null;
    if (!activeAssignment) {
      throw new AppError(403, "You are not the assigned agent for this order");
    }
  } else if (actor.role === Role.CUSTOMER) {
    throw new AppError(403, "Customers cannot update order status directly");
  }

  const isOverride = input.override === true;
  if (isOverride && actor.role !== Role.ADMIN) {
    throw new AppError(403, "Only Admin can override a status transition");
  }
  if (isOverride && !input.remarks) {
    throw new AppError(400, "Admin override requires a remarks/reason");
  }

  // COD collection happens at the moment of marking DELIVERED.
  if (input.newStatus === OrderStatus.DELIVERED && order.paymentType === PaymentMethod.COD) {
    if (!input.collectionAmount) {
      throw new AppError(400, "collectionAmount is required when marking a COD order DELIVERED");
    }
  }

  return transitionStatus({
    order,
    newStatus: input.newStatus,
    actorId: actor.id,
    remarks: input.remarks,
    metadata: input.metadata,
    override: isOverride,
    collectionAmount: input.collectionAmount,
  });
}

async function assertOrderAccess(order: { customerId: string }, actor: { id: string; role: Role }) {
  if (actor.role === Role.CUSTOMER && order.customerId !== actor.id) {
    throw new AppError(403, "You do not have access to this order");
  }
  if (actor.role === Role.AGENT) {
    const agent = await prisma.agent.findUnique({ where: { userId: actor.id } });
    const ordersTable = prisma.order; // narrow scope, avoid unused import warnings
    void ordersTable;
    if (!agent) throw new AppError(403, "Agent profile not found");
  }
}