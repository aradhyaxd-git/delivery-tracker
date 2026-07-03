// src/app.ts — final full version, all domains wired
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import identityRoutes from "@/domains/identity/identity.routes";
import configurationRoutes from "@/domains/configuration/configuration.routes";
import pricingRoutes from "@/domains/pricing/pricing.routes";
import orderRoutes from "@/domains/orders/orders.routes";
import assignmentRoutes from "@/domains/assignment/assignment.routes";
import billingRoutes from "@/domains/billing/billing.routes";
import notificationRoutes from "@/domains/notifications/notification.routes";
import webhookRoutes from "@/domains/webhooks/webhooks.routes";
import { requestId } from "@/middleware/request-id.middleware";
import { notFoundHandler, errorHandler } from "@/middleware/error.middleware";

export function createApp() {
  const app = express();

  app.use(requestId);
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  // Generic API-wide rate limit, on top of the stricter login/MFA limiters in identity.routes.ts.
  app.use(
    "/api",
    rateLimit({ windowMs: 60_000, max: 300, standardHeaders: true, legacyHeaders: false })
  );

  app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

  const v1 = express.Router();
  v1.use("/auth", identityRoutes);
  v1.use(configurationRoutes);
  v1.use("/pricing", pricingRoutes);
  v1.use("/orders", orderRoutes);
  v1.use(assignmentRoutes);
  v1.use(billingRoutes);
  v1.use(notificationRoutes);
  v1.use("/webhooks", webhookRoutes);

  app.use("/api/v1", v1);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}