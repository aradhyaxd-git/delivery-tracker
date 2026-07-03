// src/middleware/idempotency.middleware.ts
import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/utils/app-error";

const TTL_MS = 24 * 60 * 60 * 1000; // 24h

function hashBody(body: unknown): string {
  return crypto.createHash("sha256").update(JSON.stringify(body)).digest("hex");
}

/**
 * BR-015: POST /orders and any payment-recording endpoint require an
 * Idempotency-Key header. Replaying the same key + same body returns the
 * original response. Same key + different body is a 409 conflict.
 *
 * Usage: mount on a specific route, then call `res.locals.recordIdempotentResponse(body, statusCode)`
 * from inside the handler right before responding, OR just return via `res.locals.idempotencyKey`
 * and let the route call `saveIdempotentResponse` directly (simpler, used in controllers below).
 */
export async function idempotencyGuard(req: Request, res: Response, next: NextFunction) {
  const key = req.header("Idempotency-Key");
  if (!key) {
    return next(new AppError(400, "Idempotency-Key header is required for this endpoint"));
  }

  const requestHash = hashBody(req.body);
  const endpoint = `${req.method} ${req.baseUrl}${req.path}`;

  const existing = await prisma.idempotencyKey.findUnique({ where: { key } });

  if (existing) {
    if (existing.expiresAt < new Date()) {
      // Expired — treat as a fresh key.
      await prisma.idempotencyKey.delete({ where: { key } });
    } else if (existing.requestHash !== requestHash) {
      return next(
        new AppError(409, "Idempotency-Key was already used with a different request body")
      );
    } else {
      // Exact replay — return the cached response, skip the handler entirely.
      return res.status(existing.statusCode).json(existing.responseBody);
    }
  }

  res.locals.idempotencyKey = key;
  res.locals.idempotencyRequestHash = requestHash;
  res.locals.idempotencyEndpoint = endpoint;
  next();
}

export async function saveIdempotentResponse(
  res: Response,
  statusCode: number,
  body: unknown
): Promise<void> {
  const key = res.locals.idempotencyKey as string | undefined;
  if (!key) return; // route wasn't guarded — no-op

  await prisma.idempotencyKey.create({
    data: {
      key,
      endpoint: res.locals.idempotencyEndpoint,
      requestHash: res.locals.idempotencyRequestHash,
      responseBody: body as object,
      statusCode,
      expiresAt: new Date(Date.now() + TTL_MS),
    },
  });
}
