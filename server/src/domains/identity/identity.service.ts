// src/domains/identity/identity.service.ts
import { authenticator } from "otplib";
import * as QRCode from "qrcode";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "@/lib/prisma";
import { env } from "@/config/env";
import { AppError } from "@/utils/app-error";
import { hashPassword, verifyPassword } from "@/utils/password";
import {
  signAccessToken,
  signMfaChallengeToken,
  verifyMfaChallengeToken,
  generateRefreshToken,
  hashRefreshToken,
} from "@/utils/jwt";
import {encryptSecret, decryptSecret} from "@/utils/crypto";  
import { Role, AuthProvider, User } from "@prisma/client";

const googleClient = new OAuth2Client(env.google.clientId);

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days, matches JWT_REFRESH_EXPIRES_IN default

// ---------------------------------------------------------------------------
// Registration / Login (local)
// ---------------------------------------------------------------------------

export async function register(input: { name: string; email: string; password: string; role: Role }) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, "An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      authProvider: AuthProvider.LOCAL,
    },
  });

  return sanitizeUser(user);
}

export async function login(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Same error for "no such user" and "wrong password" — avoid leaking which emails exist.
  if (!user || user.authProvider !== AuthProvider.LOCAL || !user.passwordHash) {
    throw new AppError(401, "Invalid email or password");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "Invalid email or password");
  }

  if (user.mfaEnabled) {
    return { mfaRequired: true as const, challengeToken: signMfaChallengeToken(user.id) };
  }

  return issueSessionTokens(user);
}

// ---------------------------------------------------------------------------
// MFA — Admin only (BR-014)
// ---------------------------------------------------------------------------

export async function setupMfa(userId: string) {
  const user = await getUserOrThrow(userId);

  if (user.role !== Role.ADMIN) {
    // Schema supports it, but this round only Admins are required/allowed to enroll.
    throw new AppError(403, "MFA enrollment is currently Admin-only");
  }
  if (user.mfaEnabled) {
    throw new AppError(409, "MFA is already enabled for this account");
  }

  const secret = authenticator.generateSecret();
  const otpauthUri = authenticator.keyuri(user.email, env.mfa.issuer, secret);
  const qrCodeUri = await QRCode.toDataURL(otpauthUri);

  // Stored temporarily on the user row, unconfirmed until /mfa/confirm succeeds.
  // (encrypt-at-rest would wrap this; omitted here for brevity — see README note)
 await prisma.user.update({ where: { id: user.id }, data: { mfaSecret: encryptSecret(secret) } });
;

  return { secret, qrCodeUri };
}

export async function confirmMfa(userId: string, code: string) {
  const user = await getUserOrThrow(userId);
  if (!user.mfaSecret) {
    throw new AppError(400, "Call /auth/mfa/setup first");
  }
  const valid = authenticator.check(code, decryptSecret(user.mfaSecret));
  if (!valid) {
    throw new AppError(401, "Invalid TOTP code");
  }

  const backupCodes = Array.from({ length: 10 }, () => crypto.randomBytes(5).toString("hex"));
  const hashedBackupCodes = backupCodes.map((c) => hashBackupCode(c));

  await prisma.user.update({
    where: { id: user.id },
    data: { mfaEnabled: true, mfaBackupCodes: hashedBackupCodes },
  });
  

  // Shown once — the caller (controller) must surface these to the user now.
  return { backupCodes };
}

export async function mfaChallenge(challengeToken: string, code: string) {
  const { sub: userId } = verifyMfaChallengeToken(challengeToken);
  const user = await getUserOrThrow(userId);

  if (!user.mfaEnabled || !user.mfaSecret) {
    throw new AppError(400, "MFA is not enabled for this account");
  }

  const valid = authenticator.check(code, decryptSecret(user.mfaSecret));
  if (!valid) {
    throw new AppError(401, "Invalid TOTP code");
  }

  return issueSessionTokens(user);
}

export async function mfaBackupCodeLogin(challengeToken: string, backupCode: string) {
  const { sub: userId } = verifyMfaChallengeToken(challengeToken);
  const user = await getUserOrThrow(userId);

  const hashed = hashBackupCode(backupCode);
  const index = user.mfaBackupCodes.indexOf(hashed);
  if (index === -1) {
    throw new AppError(401, "Invalid or already-used backup code");
  }

  // Consume it — single use (acceptance criteria: "reuse is rejected").
  const remaining = [...user.mfaBackupCodes];
  remaining.splice(index, 1);
  await prisma.user.update({ where: { id: user.id }, data: { mfaBackupCodes: remaining } });

  return issueSessionTokens(user);
}

export async function disableMfa(userId: string, code: string) {
  const user = await getUserOrThrow(userId);
  if (!user.mfaEnabled || !user.mfaSecret) {
    throw new AppError(400, "MFA is not enabled for this account");
  }
  const valid = authenticator.check(code, decryptSecret(user.mfaSecret));
  if (!valid) {
    throw new AppError(401, "Invalid TOTP code");
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { mfaEnabled: false, mfaSecret: null, mfaBackupCodes: [] },
  });
}

function hashBackupCode(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex");
}

// ---------------------------------------------------------------------------
// Google SSO — Customer & Agent only (BR-016, BR-017)
// ---------------------------------------------------------------------------

export async function googleLogin(idToken: string) {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: env.google.clientId,
  });
  const payload = ticket.getPayload();
  if (!payload || !payload.sub || !payload.email) {
    throw new AppError(401, "Invalid Google ID token");
  }

  const { sub: googleId, email, email_verified: emailVerified, name } = payload;

  let user = await prisma.user.findUnique({ where: { googleId } });

  if (!user) {
    user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // Brand new account — Customer by default. (Agent invite flow would set role explicitly.)
      user = await prisma.user.create({
        data: {
          name: name || email,
          email,
          role: Role.CUSTOMER,
          authProvider: AuthProvider.GOOGLE,
          googleId,
          passwordHash: null,
        },
      });
    } else {
      // BR-016: Admin can never authenticate via SSO, regardless of how the account was made.
      if (user.role === Role.ADMIN) {
        throw new AppError(403, "Admin accounts cannot use Google sign-in");
      }

      if (user.authProvider === AuthProvider.LOCAL) {
        // BR-017: only auto-link on a verified Google email — never silently merge otherwise.
        if (!emailVerified) {
          throw new AppError(
            409,
            "An account with this email already exists. Please use password login."
          );
        }
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId, authProvider: AuthProvider.GOOGLE },
        });
      }
    }
  }

  if (user.role === Role.ADMIN) {
    throw new AppError(403, "Admin accounts cannot use Google sign-in");
  }

  return issueSessionTokens(user);
}

// ---------------------------------------------------------------------------
// Refresh / Logout
// ---------------------------------------------------------------------------

export async function refresh(refreshToken: string) {
  const tokenHash = hashRefreshToken(refreshToken);
  const stored = await prisma.refreshToken.findFirst({ where: { tokenHash, revoked: false } });

  if (!stored || stored.expiresAt < new Date()) {
    throw new AppError(401, "Invalid or expired refresh token");
  }

  // Rotation: revoke the old token, issue a brand new pair.
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });

  const user = await getUserOrThrow(stored.userId);
  return issueSessionTokens(user);
}

export async function logout(refreshToken: string) {
  const tokenHash = hashRefreshToken(refreshToken);
  await prisma.refreshToken.updateMany({ where: { tokenHash }, data: { revoked: true } });
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

async function issueSessionTokens(user: User) {
  const accessToken = signAccessToken(user.id, user.role);
  const refreshTokenPlain = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashRefreshToken(refreshTokenPlain),
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    },
  });

  return {
    accessToken,
    refreshToken: refreshTokenPlain,
    role: user.role,
  };
}

async function getUserOrThrow(userId: string): Promise<User> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(401, "User not found");
  return user;
}

export function sanitizeUser(user: User) {
  const { passwordHash, mfaSecret, mfaBackupCodes, ...safe } = user;
  return safe;
}
