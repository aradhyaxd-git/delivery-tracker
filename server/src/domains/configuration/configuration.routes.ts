// src/domains/configuration/configuration.routes.ts
import { Router } from "express";
import { asyncHandler } from "@/utils/async-handler";
import { requireAuth } from "@/middleware/auth.middleware";
import { requireRole, requireAdminMfa } from "@/middleware/role.middleware";
import { Role } from "@prisma/client";
import * as controller from "./configuration.controller";

const router = Router();

// Every route here is Admin-only AND requires MFA to be enabled (BR-014).
router.use(requireAuth, requireRole(Role.ADMIN), requireAdminMfa);

router.get("/zones", asyncHandler(controller.listZonesHandler));
router.post("/zones", asyncHandler(controller.createZoneHandler));
router.put("/zones/:id", asyncHandler(controller.updateZoneHandler));
router.delete("/zones/:id", asyncHandler(controller.deleteZoneHandler));

router.get("/zones/:id/pincodes", asyncHandler(controller.listPincodesHandler));
router.post("/zones/:id/pincodes", asyncHandler(controller.addPincodeHandler));
router.delete("/pincodes/:id", asyncHandler(controller.deletePincodeHandler));

router.get("/rate-cards", asyncHandler(controller.listRateCardsHandler));
router.post("/rate-cards", asyncHandler(controller.createRateCardHandler));
router.put("/rate-cards/:id", asyncHandler(controller.updateRateCardHandler));

router.get("/config", asyncHandler(controller.listConfigHandler));
router.put("/config/:key", asyncHandler(controller.updateConfigHandler));

export default router;