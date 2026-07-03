// src/domains/pricing/pricing.service.ts
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";
import { getConfigNumber } from "@/domains/configuration/configuration.service";
import { ShipmentType, RateCardStatus } from "@prisma/client";
import { QuoteInput } from "./pricing.schemas";

export interface PricingSnapshot {
  inputs: QuoteInput;
  pickupZoneId: string;
  pickupZoneName: string;
  dropZoneId: string;
  dropZoneName: string;
  shipmentType: ShipmentType;
  volumetricWeight: number;
  billableWeight: number;
  appliedRateCardId: string;
  appliedRateCardVersion: number;
  breakdown: {
    base: number;
    weight: number;
    cod: number;
    fuel: number;
    tax: number;
    discount: number;
    total: number;
  };
  configVersion: { volumetricDivisor: number; codCharge: number; fuelPercentage: number };
}

// ---- Pipeline steps, each a pure-ish function (DB reads only, no writes) ----

async function resolveZoneByPincode(pincode: string) {
  const mapping = await prisma.zonePincode.findUnique({
    where: { pincode },
    include: { zone: true },
  });
  if (!mapping) {
    throw new AppError(422, `No zone is configured for pincode ${pincode}`);
  }
  return mapping.zone;
}

function calculateVolumetricWeight(l: number, b: number, h: number, divisor: number): number {
  return (l * b * h) / divisor;
}

function classifyShipment(pickupZoneId: string, dropZoneId: string): ShipmentType {
  return pickupZoneId === dropZoneId ? ShipmentType.INTRA : ShipmentType.INTER;
}

async function resolveActiveRateCard(shipmentType: ShipmentType, orderType: QuoteInput["orderType"]) {
  const rateCard = await prisma.rateCard.findFirst({
    where: { shipmentType, orderType, status: RateCardStatus.ACTIVE },
    orderBy: { effectiveFrom: "desc" },
  });
  if (!rateCard) {
    throw new AppError(
      500,
      `No active rate card configured for ${shipmentType}/${orderType} — admin must create one`
    );
  }
  return rateCard;
}

/**
 * Runs the full deterministic pricing pipeline and returns a snapshot.
 * Used by both /pricing/quote (persists nothing) and order confirmation
 * (the resulting snapshot is what gets persisted onto the Order).
 */
export async function runPricingPipeline(input: QuoteInput): Promise<PricingSnapshot> {
  const [pickupZone, dropZone, volumetricDivisor, codChargeConfig, fuelPercentage, taxRate] =
    await Promise.all([
      resolveZoneByPincode(input.pickupPincode),
      resolveZoneByPincode(input.dropPincode),
      getConfigNumber("volumetric_divisor"),
      getConfigNumber("cod_charge"),
      getConfigNumber("fuel_percentage"),
      getConfigNumber("tax_rate"),
    ]);

  const shipmentType = classifyShipment(pickupZone.id, dropZone.id);
  const rateCard = await resolveActiveRateCard(shipmentType, input.orderType);

  const volumetricWeight = calculateVolumetricWeight(
    input.lengthCm,
    input.breadthCm,
    input.heightCm,
    volumetricDivisor
  );
  const billableWeight = Math.max(input.weightKg, volumetricWeight);

  const base = Number(rateCard.baseCharge);
  const weightCharge = billableWeight * Number(rateCard.perKgRate);
  const codSurcharge = input.paymentType === "COD" ? codChargeConfig : 0;
  const subtotalBeforeFuelAndTax = base + weightCharge + codSurcharge;
  const fuelSurcharge = subtotalBeforeFuelAndTax * (fuelPercentage / 100);
  const taxableSubtotal = subtotalBeforeFuelAndTax + fuelSurcharge;
  const tax = taxableSubtotal * (taxRate / 100);
  const discount = 0; // no discount engine this round
  const total = taxableSubtotal + tax - discount;

  return {
    inputs: input,
    pickupZoneId: pickupZone.id,
    pickupZoneName: pickupZone.name,
    dropZoneId: dropZone.id,
    dropZoneName: dropZone.name,
    shipmentType,
    volumetricWeight: round2(volumetricWeight),
    billableWeight: round2(billableWeight),
    appliedRateCardId: rateCard.id,
    appliedRateCardVersion: rateCard.version,
    breakdown: {
      base: round2(base),
      weight: round2(weightCharge),
      cod: round2(codSurcharge),
      fuel: round2(fuelSurcharge),
      tax: round2(tax),
      discount: round2(discount),
      total: round2(total),
    },
    configVersion: {
      volumetricDivisor,
      codCharge: codChargeConfig,
      fuelPercentage,
    },
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}