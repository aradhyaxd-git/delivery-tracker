// src/domains/identity/identity.schemas.ts
import { z } from "zod";
import { Role } from "@prisma/client";

export const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  // Public registration is for Customer/Agent only — Admins are seeded/created by another Admin.
  role: z.enum([Role.CUSTOMER, Role.AGENT]),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const mfaConfirmSchema = z.object({
  code: z.string().length(6),
});

export const mfaChallengeSchema = z.object({
  challengeToken: z.string().min(1),
  code: z.string().length(6),
});

export const mfaBackupCodeSchema = z.object({
  challengeToken: z.string().min(1),
  backupCode: z.string().min(1),
});

export const mfaDisableSchema = z.object({
  code: z.string().length(6),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(1),
});

export const googleAuthSchema = z.object({
  idToken: z.string().min(1),
});
