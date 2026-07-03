// src/domains/assignment/assignment.controller.ts
import { Request, Response } from "express";
import * as service from "./assignment.service";
import { manualAssignSchema, reassignSchema, listAgentsQuerySchema, toggleAvailabilitySchema } from "./assignment.schemas";

export async function manualAssignHandler(req: Request, res: Response) {
  const { agentId } = manualAssignSchema.parse(req.body);
  res.status(200).json(await service.manualAssign(req.params.id, agentId, req.user!.id));
}

export async function autoAssignHandler(req: Request, res: Response) {
  res.status(200).json(await service.autoAssign(req.params.id, req.user!.id));
}

export async function reassignHandler(req: Request, res: Response) {
  const { agentId } = reassignSchema.parse(req.body);
  res.status(200).json(await service.reassign(req.params.id, agentId, req.user!.id));
}

export async function listAgentsHandler(req: Request, res: Response) {
  const query = listAgentsQuerySchema.parse(req.query);
  res.status(200).json(await service.listAgents({ zone: query.zone, availability: query.availability }));
}

export async function toggleAvailabilityHandler(req: Request, res: Response) {
  const { status } = toggleAvailabilitySchema.parse(req.body);
  res.status(200).json(await service.toggleAvailability(req.user!.id, status));
}

export async function myOrdersHandler(req: Request, res: Response) {
  res.status(200).json(await service.myOrders(req.user!.id));
}