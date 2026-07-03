// src/domains/billing/billing.service.ts
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";
import { getConfigNumber } from "@/domains/configuration/configuration.service";
import { validateGstin, stateFromGstin } from "@/utils/gstin";
import { dispatchWebhookEvent } from "@/domains/webhooks/webhooks.service";
import { InvoiceStatus, OrderType, PaymentMethod, PaymentStatus } from "@prisma/client";

const SELLER_GSTIN = "07AAAAA0000A1Z5"; // platform's own GSTIN — would come from Configuration in a real build

// Simplified pincode -> state lookup for B2C (zone/pincode fallback, per 02_SYSTEM_DESIGN.md §4.2).
// A real build would seed a full pincode-to-state table; this is a representative subset.
const PINCODE_PREFIX_TO_STATE: Record<string, string> = {
  "11": "Delhi",
  "56": "Karnataka",
  "40": "Maharashtra",
  "60": "Tamil Nadu",
};

function stateFromPincode(pincode: string): string {
  const prefix = pincode.slice(0, 2);
  return PINCODE_PREFIX_TO_STATE[prefix] ?? `Unknown (pincode ${pincode})`;
}

/**
 * BR-011: generated on DELIVERED or COD-collected, whichever happens first.
 * Idempotent — if an invoice already exists for this order, returns it unchanged (BR-013).
 */
export async function generateInvoiceForOrder(orderId: string) {
  const existing = await prisma.invoice.findUnique({ where: { orderId } });
  if (existing) return existing;

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "Order not found");

  const snapshot = order.pricingSnapshot as { breakdown: { total: number } };
  const taxableValue = snapshot.breakdown.total;

  let pickupState: string;
  let dropState: string;
  let buyerGstin: string | null = null;

  if (order.orderType === OrderType.B2B) {
    // B2B: buyer GSTIN is required and must be validated before issuance.
    const customer = await prisma.user.findUnique({ where: { id: order.customerId } });
    buyerGstin = (customer as unknown as { gstin?: string })?.gstin ?? null;
    if (!buyerGstin) {
      throw new AppError(422, "B2B order is missing a buyer GSTIN — cannot issue invoice");
    }
    const validation = validateGstin(buyerGstin);
    if (!validation.valid) {
      throw new AppError(422, `Invalid buyer GSTIN: ${validation.reason}`);
    }
    pickupState = stateFromGstin(SELLER_GSTIN);
    dropState = stateFromGstin(buyerGstin);
  } else {
    const pickupAddress = await prisma.address.findUnique({ where: { id: order.pickupAddressId } });
    const dropAddress = await prisma.address.findUnique({ where: { id: order.dropAddressId } });
    pickupState = stateFromPincode(pickupAddress!.pincode);
    dropState = stateFromPincode(dropAddress!.pincode);
  }

  const taxRate = await getConfigNumber("tax_rate");

  let cgst = 0, sgst = 0, igst = 0;
  if (pickupState === dropState) {
    cgst = round2(taxableValue * (taxRate / 200)); // half rate each
    sgst = round2(taxableValue * (taxRate / 200));
  } else {
    igst = round2(taxableValue * (taxRate / 100));
  }
  const total = round2(taxableValue + cgst + sgst + igst);

  const invoiceNumber = `INV-${new Date().getFullYear()}-${order.trackingNumber}`;

  const invoice = await prisma.invoice.create({
    data: {
      orderId: order.id,
      invoiceNumber,
      sellerGstin: SELLER_GSTIN,
      buyerGstin,
      pickupState,
      dropState,
      taxableValue,
      cgst,
      sgst,
      igst,
      total,
      status: InvoiceStatus.ISSUED,
    },
  });

  await dispatchWebhookEvent("INVOICE_ISSUED", order.id, {
    orderId: order.id,
    invoiceNumber: invoice.invoiceNumber,
    total: invoice.total,
  });

  return invoice;
}

export async function collectCodPayment(orderId: string, amount: number, collectedBy: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "Order not found");
  if (order.paymentType !== PaymentMethod.COD) {
    throw new AppError(409, "This order is not a COD order");
  }

  const payment = await prisma.payment.findFirst({ where: { orderId, method: PaymentMethod.COD } });
  if (!payment) throw new AppError(404, "Payment ledger row not found for this order");
  if (payment.status === PaymentStatus.COMPLETED) {
    return payment; // already collected — idempotent
  }

  // Invoice may not exist yet (collection can happen before the DELIVERED transition completes).
  const invoice = await generateInvoiceForOrder(orderId).catch(() => null);

  return prisma.payment.update({
    where: { id: payment.id },
    data: {
      amount,
      status: PaymentStatus.COMPLETED,
      collectedBy,
      collectedAt: new Date(),
      invoiceId: invoice?.id,
    },
  });
}

export async function getInvoiceForOrder(orderId: string, actor: { id: string; role: string }) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "Order not found");
  if (actor.role === "CUSTOMER" && order.customerId !== actor.id) {
    throw new AppError(403, "You do not have access to this order's invoice");
  }
  const invoice = await prisma.invoice.findUnique({ where: { orderId } });
  if (!invoice) throw new AppError(404, "No invoice has been issued for this order yet");
  return invoice;
}

export async function listInvoices(filters: { zone?: string; agentId?: string; dateFrom?: string; dateTo?: string }) {
  return prisma.invoice.findMany({
    where: {
      invoiceDate: {
        gte: filters.dateFrom ? new Date(filters.dateFrom) : undefined,
        lte: filters.dateTo ? new Date(filters.dateTo) : undefined,
      },
      order: {
        pickupZoneId: filters.zone,
        assignments: filters.agentId ? { some: { agentId: filters.agentId, isActive: true } } : undefined,
      },
    },
    include: { order: true },
    orderBy: { invoiceDate: "desc" },
  });
}

export async function listPaymentsForOrder(orderId: string) {
  return prisma.payment.findMany({ where: { orderId } });
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}