// src/domains/webhooks/webhooks.controller.ts
import { Request, Response } from "express";
import * as service from "./webhooks.service";
import { createSubscriptionSchema } from "./webhooks.schemas";

export async function createSubscriptionHandler(req: Request, res: Response) {
  const { url, eventTypes } = createSubscriptionSchema.parse(req.body);
  res.status(201).json(await service.createSubscription(req.user!.id, url, eventTypes as never));
}

export async function listSubscriptionsHandler(req: Request, res: Response) {
  res.status(200).json(await service.listSubscriptions(req.user!.id));
}

export async function deleteSubscriptionHandler(req: Request, res: Response) {
  res.status(200).json(await service.deleteSubscription(req.params.id, req.user!.id));
}

export async function listDeliveriesHandler(req: Request, res: Response) {
  res.status(200).json(await service.listDeliveries(req.params.id, req.user!.id));
}