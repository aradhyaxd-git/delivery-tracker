// src/middleware/error.middleware.ts — replace entirely (adds requestId to error responses)
import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "@/utils/app-error";

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    error: { message: `Route not found: ${req.method} ${req.originalUrl}`, requestId: req.requestId },
  });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: { message: "Validation failed", details: err.flatten(), requestId: req.requestId },
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { message: err.message, details: err.details, requestId: req.requestId },
    });
  }

  // eslint-disable-next-line no-console
  console.error(`[${req.requestId}] Unhandled error:`, err);
  return res.status(500).json({
    error: { message: "Internal server error", requestId: req.requestId },
  });
}