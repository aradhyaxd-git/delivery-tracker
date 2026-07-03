// src/domains/billing/billing.routes.ts
import { Router } from "express";
import { asyncHandler } from "@/utils/async-handler";
import { requireAuth } from "@/middleware/auth.middleware";
import { requireRole, requireAdminMfa } from "@/middleware/role.middleware";
import { idempotencyGuard } from "@/middleware/idempotency.middleware";
import { Role } from "@prisma/client";
import * as controller from "./billing.controller";

const router = Router();

router.use(requireAuth);

router.get("/invoices", requireRole(Role.ADMIN), requireAdminMfa, asyncHandler(controller.listInvoicesHandler));
router.get("/orders/:id/invoice", asyncHandler(controller.getInvoiceHandler));
router.post(
  "/orders/:id/payments/collect",
  requireRole(Role.AGENT),
  idempotencyGuard,
  asyncHandler(controller.collectPaymentHandler)
);
router.get("/orders/:id/payments", asyncHandler(controller.listPaymentsHandler));

export default router;