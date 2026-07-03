// src/domains/configuration/configuration.schemas.ts
import { z } from "zod";
import { ShipmentType, OrderType } from "@prisma/client";

export const createZoneSchema = z.object({
  name: z.string().min(2).max(100),
});

export const updateZoneSchema = z.object({
  name: z.string().min(2).max(100),
});

export const createPincodeSchema = z.object({
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits"),
});

export const createRateCardSchema = z.object({
  shipmentType: z.nativeEnum(ShipmentType),
  orderType: z.nativeEnum(OrderType),
  baseCharge: z.number().nonnegative(),
  perKgRate: z.number().nonnegative(),
  effectiveFrom: z.string().datetime().optional(),
});

export const updateRateCardSchema = z.object({
  baseCharge: z.number().nonnegative(),
  perKgRate: z.number().nonnegative(),
  effectiveFrom: z.string().datetime().optional(),
});

export const updateConfigSchema = z.object({
  value: z.string().min(1),
});