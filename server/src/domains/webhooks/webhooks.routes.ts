// src/domains/webhooks/webhooks.routes.ts
import { Router } from "express";
import { asyncHandler } from "@/utils/async-handler";
import { requireAuth } from "@/middleware/auth.middleware";
import { requireRole, requireAdminMfa } from "@/middleware/role.middleware";
import { Role } from "@prisma/client";
import * as controller from "./webhooks.controller";

const router = Router();

router.use(requireAuth, requireRole(Role.ADMIN), requireAdminMfa);

router.post("/", asyncHandler(controller.createSubscriptionHandler));
router.get("/", asyncHandler(controller.listSubscriptionsHandler));
router.delete("/:id", asyncHandler(controller.deleteSubscriptionHandler));
router.get("/:id/deliveries", asyncHandler(controller.listDeliveriesHandler));

export default router;