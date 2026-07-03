// src/utils/jwt.ts
import jwt, { SignOptions } from "jsonwebtoken";
import crypto from "crypto";
import { env } from "@/config/env";
import { Role } from "@prisma/client";

export interface AccessTokenPayload {
  sub: string; // user id
  role: Role;
  type: "access";
}

export interface MfaChallengePayload {
  sub: string;
  type: "mfa_challenge";
}

export function signAccessToken(userId: string, role: Role): string {
  const payload: AccessTokenPayload = { sub: userId, role, type: "access" };
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  } as SignOptions);
}

export function signMfaChallengeToken(userId: string): string {
  const payload: MfaChallengePayload = { sub: userId, type: "mfa_challenge" };
  // Short-lived — just long enough for the user to type a 6-digit code.
  return jwt.sign(payload, env.jwt.accessSecret, { expiresIn: "5m" });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.jwt.accessSecret) as AccessTokenPayload;
}

export function verifyMfaChallengeToken(token: string): MfaChallengePayload {
  const decoded = jwt.verify(token, env.jwt.accessSecret) as MfaChallengePayload;
  if (decoded.type !== "mfa_challenge") {
    throw new Error("Invalid challenge token");
  }
  return decoded;
}

/**
 * Refresh tokens are opaque random strings, not JWTs — we store only their hash
 * in `refresh_tokens.token_hash` so a leaked DB doesn't leak usable tokens.
 */
export function generateRefreshToken(): string {
  return crypto.randomBytes(48).toString("hex");
}

export function hashRefreshToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
