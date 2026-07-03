// src/domains/orders/orders.schemas.ts — replace createOrderSchema with this version
import { z } from "zod";
import { OrderType, PaymentMethod } from "@prisma/client";
import { validateGstin } from "@/utils/gstin";

export const createOrderSchema = z
  .object({
    pickupPincode: z.string().regex(/^\d{6}$/),
    dropPincode: z.string().regex(/^\d{6}$/),
    lengthCm: z.number().positive(),
    breadthCm: z.number().positive(),
    heightCm: z.number().positive(),
    weightKg: z.number().positive(),
    orderType: z.nativeEnum(OrderType),
    paymentType: z.nativeEnum(PaymentMethod),
    buyerGstin: z.string().length(15).optional(),
    pickupAddress: z.object({ line1: z.string().min(1), line2: z.string().optional() }),
    dropAddress: z.object({ line1: z.string().min(1), line2: z.string().optional() }),
    customerId: z.string().uuid().optional(), // Admin creating on behalf of a customer
  })
  // Fail fast at order creation, not just at invoice time — better UX, same business rule.
  .superRefine((data, ctx) => {
    if (data.orderType === OrderType.B2B) {
      if (!data.buyerGstin) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["buyerGstin"], message: "buyerGstin is required for B2B orders" });
        return;
      }
      const result = validateGstin(data.buyerGstin);
      if (!result.valid) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["buyerGstin"], message: result.reason });
      }
    }
  });

export const listOrdersQuerySchema = z.object({
  status: z.string().optional(),
  zone: z.string().uuid().optional(),
  agentId: z.string().uuid().optional(),
});

export const updateStatusSchema = z.object({
  newStatus: z.enum([
    "CREATED", "ASSIGNED", "PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY",
    "DELIVERED", "FAILED", "RESCHEDULED", "CANCELLED",
  ]),
  remarks: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  collectionAmount: z.number().positive().optional(),
  override: z.boolean().optional(),
});

export const rescheduleSchema = z.object({
  newDate: z.string().datetime(),
});