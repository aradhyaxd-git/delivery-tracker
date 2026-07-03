// src/domains/pricing/pricing.routes.ts
import { Router } from "express";
import { asyncHandler } from "@/utils/async-handler";
import { requireAuth } from "@/middleware/auth.middleware";
import * as controller from "./pricing.controller";

const router = Router();

// Any authenticated role (Customer requesting their own quote, Admin quoting on behalf of someone).
router.post("/quote", requireAuth, asyncHandler(controller.quoteHandler));

export default router;