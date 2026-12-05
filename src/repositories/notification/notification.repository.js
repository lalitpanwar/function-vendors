/**
 * -------------------------------
 * File: notification.repository.js
 *
 * Purpose: Database operations for Notification (in-app messages shown in a
 * user's dashboard bell).
 *
 * RESPONSIBILITIES:
 * - Create a notification
 * - Latest notifications + unread count for a user
 * - Mark all of a user's notifications read
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function createNotification(data) {
  return prisma.notification.create({ data });
}

export async function findNotificationsForUser(userId, take) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take,
    select: { id: true, type: true, title: true, message: true, isRead: true, createdAt: true },
  });
}

export async function countUnreadNotifications(userId) {
  return prisma.notification.count({ where: { userId, isRead: false } });
}

export async function markAllNotificationsRead(userId) {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });
}
