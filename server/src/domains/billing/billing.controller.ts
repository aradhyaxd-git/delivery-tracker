// src/domains/billing/billing.controller.ts
import { Request, Response } from "express";
import * as service from "./billing.service";
import { saveIdempotentResponse } from "@/middleware/idempotency.middleware";
import { collectPaymentSchema, listInvoicesQuerySchema } from "./billing.schemas";

export async function collectPaymentHandler(req: Request, res: Response) {
  const { amount } = collectPaymentSchema.parse(req.body);
  const result = await service.collectCodPayment(req.params.id, amount, req.user!.id);
  await saveIdempotentResponse(res, 200, result);
  res.status(200).json(result);
}

export async function getInvoiceHandler(req: Request, res: Response) {
  res.status(200).json(await service.getInvoiceForOrder(req.params.id, req.user!));
}

export async function listInvoicesHandler(req: Request, res: Response) {
  const query = listInvoicesQuerySchema.parse(req.query);
  res.status(200).json(await service.listInvoices(query));
}

export async function listPaymentsHandler(req: Request, res: Response) {
  res.status(200).json(await service.listPaymentsForOrder(req.params.id));
}