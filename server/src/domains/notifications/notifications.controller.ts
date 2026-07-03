// src/domains/notifications/notifications.controller.ts
import { Request, Response } from "express";
import { prisma } from "@/lib/prisma";

export async function listNotificationsHandler(req: Request, res: Response) {
  res.status(200).json(
    await prisma.notification.findMany({ where: { orderId: req.params.id }, orderBy: { id: "desc" } })
  );
}