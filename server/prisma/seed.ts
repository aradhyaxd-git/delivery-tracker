// prisma/seed.ts
import { PrismaClient, Role, AuthProvider, ShipmentType, OrderType, RateCardStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // --- Admin user -----------------------------------------------------
  const adminPasswordHash = await bcrypt.hash("ChangeMe123!", 12);
  await prisma.user.upsert({
    where: { email: "admin@delivery-tracker.dev" },
    update: {},
    create: {
      name: "Default Admin",
      email: "admin@delivery-tracker.dev",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      authProvider: AuthProvider.LOCAL,
    },
  });

  // --- Zones + pincodes -------------------------------------------------
  const zoneNorth = await prisma.zone.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: { id: "00000000-0000-0000-0000-000000000001", name: "Zone North" },
  });
  const zoneSouth = await prisma.zone.upsert({
    where: { id: "00000000-0000-0000-0000-000000000002" },
    update: {},
    create: { id: "00000000-0000-0000-0000-000000000002", name: "Zone South" },
  });

  await prisma.zonePincode.upsert({
    where: { pincode: "110001" },
    update: {},
    create: { zoneId: zoneNorth.id, pincode: "110001" },
  });
  await prisma.zonePincode.upsert({
    where: { pincode: "110002" },
    update: {},
    create: { zoneId: zoneNorth.id, pincode: "110002" },
  });
  await prisma.zonePincode.upsert({
    where: { pincode: "560001" },
    update: {},
    create: { zoneId: zoneSouth.id, pincode: "560001" },
  });
  await prisma.zonePincode.upsert({
    where: { pincode: "560002" },
    update: {},
    create: { zoneId: zoneSouth.id, pincode: "560002" },
  });

  // --- Rate cards: one per (shipmentType x orderType) combo -------------
  const rateCardCombos: Array<{ shipmentType: ShipmentType; orderType: OrderType; baseCharge: number; perKgRate: number }> = [
    { shipmentType: "INTRA", orderType: "B2C", baseCharge: 30, perKgRate: 10 },
    { shipmentType: "INTER", orderType: "B2C", baseCharge: 50, perKgRate: 15 },
    { shipmentType: "INTRA", orderType: "B2B", baseCharge: 40, perKgRate: 12 },
    { shipmentType: "INTER", orderType: "B2B", baseCharge: 70, perKgRate: 18 },
  ];

  for (const combo of rateCardCombos) {
    const existing = await prisma.rateCard.findFirst({
      where: { shipmentType: combo.shipmentType, orderType: combo.orderType, status: RateCardStatus.ACTIVE },
    });
    if (!existing) {
      await prisma.rateCard.create({
        data: {
          shipmentType: combo.shipmentType,
          orderType: combo.orderType,
          baseCharge: combo.baseCharge,
          perKgRate: combo.perKgRate,
          version: 1,
          effectiveFrom: new Date(),
          status: RateCardStatus.ACTIVE,
        },
      });
    }
  }

  // --- Base configuration ------------------------------------------------
  const configDefaults: Record<string, string> = {
    cod_charge: "25",
    volumetric_divisor: "5000",
    fuel_percentage: "8",
    tax_rate: "18",
  };

  for (const [key, value] of Object.entries(configDefaults)) {
    await prisma.configuration.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  // eslint-disable-next-line no-console
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
