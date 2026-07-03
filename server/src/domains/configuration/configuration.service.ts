// src/domains/configuration/configuration.service.ts
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";
import { RateCardStatus, ShipmentType, OrderType } from "@prisma/client";

// ---------------- Zones ----------------

export async function createZone(name: string) {
  return prisma.zone.create({ data: { name } });
}

export async function listZones() {
  return prisma.zone.findMany({ include: { pincodes: true } });
}

export async function updateZone(id: string, name: string) {
  await assertZoneExists(id);
  return prisma.zone.update({ where: { id }, data: { name } });
}

export async function deleteZone(id: string) {
  await assertZoneExists(id);
  const pincodeCount = await prisma.zonePincode.count({ where: { zoneId: id } });
  if (pincodeCount > 0) {
    throw new AppError(409, "Cannot delete a zone that still has pincodes mapped to it");
  }
  await prisma.zone.delete({ where: { id } });
}

async function assertZoneExists(id: string) {
  const zone = await prisma.zone.findUnique({ where: { id } });
  if (!zone) throw new AppError(404, "Zone not found");
  return zone;
}

// ---------------- Zone <-> Pincode ----------------

export async function addPincodeToZone(zoneId: string, pincode: string) {
  await assertZoneExists(zoneId);
  const existing = await prisma.zonePincode.findUnique({ where: { pincode } });
  if (existing) {
    throw new AppError(409, `Pincode ${pincode} is already mapped to a zone`);
  }
  return prisma.zonePincode.create({ data: { zoneId, pincode } });
}

export async function listPincodesForZone(zoneId: string) {
  await assertZoneExists(zoneId);
  return prisma.zonePincode.findMany({ where: { zoneId } });
}

export async function deletePincode(id: string) {
  const existing = await prisma.zonePincode.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, "Pincode mapping not found");
  await prisma.zonePincode.delete({ where: { id } });
}

// ---------------- Rate Cards ----------------
// "PUT /rate-cards/:id creates a new version, deactivates old — never mutate in place" (03_DATABASE_AND_API.md)

export async function createRateCard(input: {
  shipmentType: ShipmentType;
  orderType: OrderType;
  baseCharge: number;
  perKgRate: number;
  effectiveFrom?: string;
}) {
  const existingActive = await prisma.rateCard.findFirst({
    where: { shipmentType: input.shipmentType, orderType: input.orderType, status: RateCardStatus.ACTIVE },
  });

  return prisma.rateCard.create({
    data: {
      shipmentType: input.shipmentType,
      orderType: input.orderType,
      baseCharge: input.baseCharge,
      perKgRate: input.perKgRate,
      version: existingActive ? existingActive.version + 1 : 1,
      effectiveFrom: input.effectiveFrom ? new Date(input.effectiveFrom) : new Date(),
      status: RateCardStatus.ACTIVE,
    },
  });
}

export async function listRateCards() {
  return prisma.rateCard.findMany({ orderBy: [{ shipmentType: "asc" }, { orderType: "asc" }, { version: "desc" }] });
}

export async function updateRateCard(
  id: string,
  input: { baseCharge: number; perKgRate: number; effectiveFrom?: string }
) {
  const current = await prisma.rateCard.findUnique({ where: { id } });
  if (!current) throw new AppError(404, "Rate card not found");

  // Versioned, immutable history (BR-004): deactivate the old row, create a new one.
  return prisma.$transaction(async (tx) => {
    const effectiveFrom = input.effectiveFrom ? new Date(input.effectiveFrom) : new Date();

    await tx.rateCard.update({
      where: { id: current.id },
      data: { status: RateCardStatus.INACTIVE, effectiveTo: effectiveFrom },
    });

    return tx.rateCard.create({
      data: {
        shipmentType: current.shipmentType,
        orderType: current.orderType,
        baseCharge: input.baseCharge,
        perKgRate: input.perKgRate,
        version: current.version + 1,
        effectiveFrom,
        status: RateCardStatus.ACTIVE,
      },
    });
  });
}

// ---------------- Configuration (key-value) ----------------

export async function listConfig() {
  return prisma.configuration.findMany();
}

export async function upsertConfig(key: string, value: string) {
  return prisma.configuration.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function getConfigValue(key: string): Promise<string> {
  const row = await prisma.configuration.findUnique({ where: { key } });
  if (!row) throw new AppError(500, `Missing required configuration key: ${key}`);
  return row.value;
}

export async function getConfigNumber(key: string): Promise<number> {
  const value = await getConfigValue(key);
  const parsed = Number(value);
  if (Number.isNaN(parsed)) throw new AppError(500, `Configuration key "${key}" is not numeric`);
  return parsed;
}