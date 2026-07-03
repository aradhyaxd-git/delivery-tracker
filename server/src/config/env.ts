// src/config/env.ts
import "dotenv/config";

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  port: parseInt(process.env.PORT || "4000", 10),
  nodeEnv: process.env.NODE_ENV || "development",

  databaseUrl: required("DATABASE_URL"),

  jwt: {
    accessSecret: required("JWT_ACCESS_SECRET"),
    refreshSecret: required("JWT_REFRESH_SECRET"),
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },

  mfa: {
    issuer: process.env.MFA_ISSUER || "DeliveryTracker",
    encryptionKey: process.env.MFA_ENCRYPTION_KEY || "",
  },

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || "",
  },

  email: {
    provider: process.env.EMAIL_PROVIDER || "resend",
    apiKey: process.env.EMAIL_API_KEY || "",
    from: process.env.EMAIL_FROM || "no-reply@delivery-tracker.dev",
  },

  loginRateLimit: {
    windowMs: parseInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MS || "60000", 10),
    maxAttempts: parseInt(process.env.LOGIN_RATE_LIMIT_MAX_ATTEMPTS || "5", 10),
    lockoutMs: parseInt(process.env.LOGIN_LOCKOUT_MS || "300000", 10),
  },
};
