// src/domains/identity/identity.controller.ts
import { Request, Response } from "express";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";
import * as identityService from "./identity.service";
import {
  registerSchema,
  loginSchema,
  mfaConfirmSchema,
  mfaChallengeSchema,
  mfaBackupCodeSchema,
  mfaDisableSchema,
  refreshSchema,
  logoutSchema,
  googleAuthSchema,
} from "./identity.schemas";

export async function registerHandler(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);
  const user = await identityService.register(input);
  res.status(201).json(user);
}

export async function loginHandler(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const result = await identityService.login(input);
  res.status(200).json(result);
}

export async function mfaSetupHandler(req: Request, res: Response) {
  const result = await identityService.setupMfa(req.user!.id);
  res.status(200).json(result);
}

export async function mfaConfirmHandler(req: Request, res: Response) {
  const { code } = mfaConfirmSchema.parse(req.body);
  const result = await identityService.confirmMfa(req.user!.id, code);
  res.status(200).json(result);
}

export async function mfaChallengeHandler(req: Request, res: Response) {
  const { challengeToken, code } = mfaChallengeSchema.parse(req.body);
  const result = await identityService.mfaChallenge(challengeToken, code);
  res.status(200).json(result);
}

export async function mfaBackupCodeHandler(req: Request, res: Response) {
  const { challengeToken, backupCode } = mfaBackupCodeSchema.parse(req.body);
  const result = await identityService.mfaBackupCodeLogin(challengeToken, backupCode);
  res.status(200).json(result);
}

export async function mfaDisableHandler(req: Request, res: Response) {
  const { code } = mfaDisableSchema.parse(req.body);
  await identityService.disableMfa(req.user!.id, code);
  res.status(204).send();
}

export async function refreshHandler(req: Request, res: Response) {
  const { refreshToken } = refreshSchema.parse(req.body);
  const result = await identityService.refresh(refreshToken);
  res.status(200).json(result);
}

export async function logoutHandler(req: Request, res: Response) {
  const { refreshToken } = logoutSchema.parse(req.body);
  await identityService.logout(refreshToken);
  res.status(204).send();
}

export async function googleAuthHandler(req: Request, res: Response) {
  const { idToken } = googleAuthSchema.parse(req.body);
  const result = await identityService.googleLogin(idToken);
  res.status(200).json(result);
}

export async function meHandler(req: Request, res: Response) {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) throw new AppError(404, "User not found");
  res.status(200).json(identityService.sanitizeUser(user));
}
