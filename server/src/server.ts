// src/server.ts — replace entirely
import "dotenv/config";
import { createApp } from "@/app";
import { env } from "@/config/env";
import { validateEnvOrThrow } from "@/middleware/validate-env";

validateEnvOrThrow();

const app = createApp();

const server = app.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`Delivery Tracker API listening on port ${env.port} [${env.nodeEnv}]`);
});

// Graceful shutdown — useful on Render/Railway during redeploys.
process.on("SIGTERM", () => {
  // eslint-disable-next-line no-console
  console.log("SIGTERM received, shutting down gracefully");
  server.close(() => process.exit(0));
});