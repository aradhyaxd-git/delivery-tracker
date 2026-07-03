// src/domains/billing/billing.schemas.ts
import { z } from "zod";

export const collectPaymentSchema = z.object({
  amount: z.number().positive(),
});

export const listInvoicesQuerySchema = z.object({
  zone: z.string().uuid().optional(),
  agentId: z.string().uuid().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
});