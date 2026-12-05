/**
 * ----------------------------------
 * File: notification.service.js
 *
 * Purpose: in-app notifications (the dashboard bell)
 *
 * RESPONSIBILITIES:
 * - Staff → professional message (e.g. "complete your profile")
 * - A user's latest notifications + unread count
 * - Mark a user's notifications read
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import {
  countUnreadNotifications,
  createNotification,
  findNotificationsForUser,
  markAllNotificationsRead,
} from "@/repositories/notification/notification.repository";
import { findProfessionalById } from "@/repositories/professional/professional.repository";

const BELL_LIMIT = 15;

export async function sendNotificationToProfessional(professionalId, { title, message }) {
  const professional = await findProfessionalById(professionalId);
  if (!professional) {
    return errorResponse("Professional not found.");
  }

  await createNotification({ userId: professional.userId, type: "SYSTEM", title, message });

  return successResponse(`Notification sent to ${professional.user?.name || "the professional"}.`);
}

export async function getNotificationsForUser(userId) {
  const [items, unreadCount] = await Promise.all([
    findNotificationsForUser(userId, BELL_LIMIT),
    countUnreadNotifications(userId),
  ]);
  return { items, unreadCount };
}

export async function markNotificationsRead(userId) {
  await markAllNotificationsRead(userId);
  return successResponse("Notifications marked as read.");
}
