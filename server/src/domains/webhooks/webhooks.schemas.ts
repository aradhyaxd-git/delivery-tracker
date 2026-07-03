// src/domains/webhooks/webhooks.schemas.ts
import { z } from "zod";

export const createSubscriptionSchema = z.object({
  url: z.string().url(),
  eventTypes: z.array(z.enum(["ORDER_STATUS_CHANGED", "INVOICE_ISSUED"])).min(1),
});