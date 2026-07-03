// src/middleware/role.middleware.ts
import { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import { AppError } from "@/utils/app-error";
import { prisma } from "@/lib/prisma";

/**
 * Restricts a route to one or more roles. Must run after requireAuth.
 */
export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, "Not authenticated"));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, "You do not have permission to access this resource"));
    }
    next();
  };
}

/**
 * BR-014: Admin accounts must have TOTP MFA enabled before they can access
 * any Configuration, Billing, or Assignment override endpoint.
 * Mount this after requireAuth + requireRole(Role.ADMIN) on those routes only.
 */
export async function requireAdminMfa(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new AppError(401, "Not authenticated"));
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) {
    return next(new AppError(401, "User not found"));
  }

  if (!user.mfaEnabled) {
    return next(
      new AppError(
        403,
        "MFA setup is required before accessing Configuration, Billing, or Assignment-override routes"
      )
    );
  }

  next();
}
