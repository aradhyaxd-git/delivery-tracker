// src/domains/pricing/pricing.schemas.ts
import { z } from "zod";
import { OrderType, PaymentMethod } from "@prisma/client";

export const quoteSchema = z.object({
  pickupPincode: z.string().regex(/^\d{6}$/),
  dropPincode: z.string().regex(/^\d{6}$/),
  lengthCm: z.number().positive(),
  breadthCm: z.number().positive(),
  heightCm: z.number().positive(),
  weightKg: z.number().positive(),
  orderType: z.nativeEnum(OrderType),
  paymentType: z.nativeEnum(PaymentMethod),
});

export type QuoteInput = z.infer<typeof quoteSchema>;