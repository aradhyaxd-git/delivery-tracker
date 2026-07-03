// src/domains/pricing/pricing.controller.ts
import { Request, Response } from "express";
import { quoteSchema } from "./pricing.schemas";
import { runPricingPipeline } from "./pricing.service";

export async function quoteHandler(req: Request, res: Response) {
  const input = quoteSchema.parse(req.body);
  const snapshot = await runPricingPipeline(input);
  res.status(200).json(snapshot);
}