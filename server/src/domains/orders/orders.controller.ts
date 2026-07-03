// src/domains/orders/orders.controller.ts
import { Request, Response } from "express";
import * as service from "./orders.service";
import { createOrderSchema, listOrdersQuerySchema, updateStatusSchema, rescheduleSchema } from "./orders.schemas";
import { saveIdempotentResponse } from "@/middleware/idempotency.middleware";
import * as rescheduleService from "@/domains/orders/reschedule.service";

export async function createOrderHandler(req: Request, res: Response) {
  const input = createOrderSchema.parse(req.body);
  const order = await service.createOrder(input, req.user!);
  await saveIdempotentResponse(res, 201, order);
  res.status(201).json(order);
}

export async function listOrdersHandler(req: Request, res: Response) {
  const query = listOrdersQuerySchema.parse(req.query);
  res.status(200).json(await service.listOrders(query, req.user!));
}

export async function getOrderHandler(req: Request, res: Response) {
  res.status(200).json(await service.getOrder(req.params.id, req.user!));
}

export async function getTrackingHandler(req: Request, res: Response) {
  res.status(200).json(await service.getTracking(req.params.id, req.user!));
}

export async function updateStatusHandler(req: Request, res: Response) {
  const input = updateStatusSchema.parse(req.body);
  res.status(200).json(await service.updateOrderStatus(req.params.id, input, req.user!));
}

export async function rescheduleHandler(req: Request, res: Response) {
  const { newDate } = rescheduleSchema.parse(req.body);
  res.status(200).json(await rescheduleService.rescheduleOrder(req.params.id, newDate, req.user!));
}