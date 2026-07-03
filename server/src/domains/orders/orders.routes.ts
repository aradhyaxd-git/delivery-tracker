// src/domains/orders/orders.routes.ts
import { Router } from "express";
import { asyncHandler } from "@/utils/async-handler";
import { requireAuth } from "@/middleware/auth.middleware";
import { idempotencyGuard } from "@/middleware/idempotency.middleware";
import * as controller from "./orders.controller";

const router = Router();

router.use(requireAuth);

router.post("/", idempotencyGuard, asyncHandler(controller.createOrderHandler));
router.get("/", asyncHandler(controller.listOrdersHandler));
router.get("/:id", asyncHandler(controller.getOrderHandler));
router.get("/:id/tracking", asyncHandler(controller.getTrackingHandler));
router.patch("/:id/status", asyncHandler(controller.updateStatusHandler));
router.post("/:id/reschedule", asyncHandler(controller.rescheduleHandler));

export default router;