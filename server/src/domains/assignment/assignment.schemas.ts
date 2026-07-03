// src/domains/assignment/assignment.schemas.ts
import { z } from "zod";

export const manualAssignSchema = z.object({
  agentId: z.string().uuid(),
});

export const reassignSchema = z.object({
  agentId: z.string().uuid().optional(),
});

export const listAgentsQuerySchema = z.object({
  zone: z.string().uuid().optional(),
  availability: z.enum(["AVAILABLE", "OFFLINE"]).optional(),
});

export const toggleAvailabilitySchema = z.object({
  status: z.enum(["AVAILABLE", "OFFLINE"]),
});