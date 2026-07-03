// src/domains/identity/identity.routes.ts
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { asyncHandler } from "@/utils/async-handler";
import { requireAuth } from "@/middleware/auth.middleware";
import { env } from "@/config/env";
import * as controller from "./identity.controller";

const router = Router();

// NFR: login rate limiting / lockout after repeated failed attempts.
const loginLimiter = rateLimit({
  windowMs: env.loginRateLimit.windowMs,
  max: env.loginRateLimit.maxAttempts,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: "Too many login attempts. Please try again shortly." } },
});

const mfaChallengeLimiter = rateLimit({
  windowMs: env.loginRateLimit.windowMs,
  max: env.loginRateLimit.maxAttempts,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: "Too many MFA attempts. Please try again shortly." } },
});

router.post("/register", asyncHandler(controller.registerHandler));
router.post("/login", loginLimiter, asyncHandler(controller.loginHandler));

router.post("/mfa/setup", requireAuth, asyncHandler(controller.mfaSetupHandler));
router.post("/mfa/confirm", requireAuth, asyncHandler(controller.mfaConfirmHandler));
router.post("/mfa/challenge", mfaChallengeLimiter, asyncHandler(controller.mfaChallengeHandler));
router.post("/mfa/backup-code", mfaChallengeLimiter, asyncHandler(controller.mfaBackupCodeHandler));
router.post("/mfa/disable", requireAuth, asyncHandler(controller.mfaDisableHandler));

router.post("/refresh", asyncHandler(controller.refreshHandler));
router.post("/logout", asyncHandler(controller.logoutHandler));

router.post("/google", asyncHandler(controller.googleAuthHandler));

router.get("/me", requireAuth, asyncHandler(controller.meHandler));

export default router;
