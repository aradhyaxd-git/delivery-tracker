// src/domains/configuration/configuration.controller.ts
import { Request, Response } from "express";
import * as service from "./configuration.service";
import {
  createZoneSchema,
  updateZoneSchema,
  createPincodeSchema,
  createRateCardSchema,
  updateRateCardSchema,
  updateConfigSchema,
} from "./configuration.schemas";

export async function createZoneHandler(req: Request, res: Response) {
  const { name } = createZoneSchema.parse(req.body);
  res.status(201).json(await service.createZone(name));
}

export async function listZonesHandler(_req: Request, res: Response) {
  res.status(200).json(await service.listZones());
}

export async function updateZoneHandler(req: Request, res: Response) {
  const { name } = updateZoneSchema.parse(req.body);
  res.status(200).json(await service.updateZone(req.params.id, name));
}

export async function deleteZoneHandler(req: Request, res: Response) {
  await service.deleteZone(req.params.id);
  res.status(204).send();
}

export async function addPincodeHandler(req: Request, res: Response) {
  const { pincode } = createPincodeSchema.parse(req.body);
  res.status(201).json(await service.addPincodeToZone(req.params.id, pincode));
}

export async function listPincodesHandler(req: Request, res: Response) {
  res.status(200).json(await service.listPincodesForZone(req.params.id));
}

export async function deletePincodeHandler(req: Request, res: Response) {
  await service.deletePincode(req.params.id);
  res.status(204).send();
}

export async function createRateCardHandler(req: Request, res: Response) {
  const input = createRateCardSchema.parse(req.body);
  res.status(201).json(await service.createRateCard(input));
}

export async function listRateCardsHandler(_req: Request, res: Response) {
  res.status(200).json(await service.listRateCards());
}

export async function updateRateCardHandler(req: Request, res: Response) {
  const input = updateRateCardSchema.parse(req.body);
  res.status(200).json(await service.updateRateCard(req.params.id, input));
}

export async function listConfigHandler(_req: Request, res: Response) {
  res.status(200).json(await service.listConfig());
}

export async function updateConfigHandler(req: Request, res: Response) {
  const { value } = updateConfigSchema.parse(req.body);
  res.status(200).json(await service.upsertConfig(req.params.key, value));
}