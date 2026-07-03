// src/domains/notifications/notifications.routes.ts
import { Router } from "express";
import { asyncHandler } from "@/utils/async-handler";
import { requireAuth } from "@/middleware/auth.middleware";
import * as controller from "./notifications.controller";

const router = Router();

router.get("/orders/:id/notifications", requireAuth, asyncHandler(controller.listNotificationsHandler));

export default router;