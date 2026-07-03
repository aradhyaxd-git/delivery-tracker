// src/utils/tracking-number.ts
import crypto from "crypto";

export function generateTrackingNumber(): string {
  const random = crypto.randomBytes(5).toString("hex").toUpperCase();
  return `DT-${Date.now().toString(36).toUpperCase()}-${random}`;
}