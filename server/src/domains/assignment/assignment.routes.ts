// src/domains/assignment/assignment.routes.ts
import { Router } from "express";
import { asyncHandler } from "@/utils/async-handler";
import { requireAuth } from "@/middleware/auth.middleware";
import { requireRole, requireAdminMfa } from "@/middleware/role.middleware";
import { Role } from "@prisma/client";
import * as controller from "./assignment.controller";

const router = Router();

router.use(requireAuth);

// Agent self-service — no MFA gate, Agents don't have MFA this round.
router.patch("/agents/me/availability", requireRole(Role.AGENT), asyncHandler(controller.toggleAvailabilityHandler));
router.get("/agents/me/orders", requireRole(Role.AGENT), asyncHandler(controller.myOrdersHandler));

// Admin-only, MFA-gated (assignment overrides are explicitly named in BR-014).
router.get("/agents", requireRole(Role.ADMIN), requireAdminMfa, asyncHandler(controller.listAgentsHandler));
router.post("/orders/:id/assign", requireRole(Role.ADMIN), requireAdminMfa, asyncHandler(controller.manualAssignHandler));
router.post("/orders/:id/auto-assign", requireRole(Role.ADMIN), requireAdminMfa, asyncHandler(controller.autoAssignHandler));
router.post("/orders/:id/reassign", requireRole(Role.ADMIN), requireAdminMfa, asyncHandler(controller.reassignHandler));

export default router;