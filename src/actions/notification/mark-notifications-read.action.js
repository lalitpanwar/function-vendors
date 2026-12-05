/**
 * ----------------------------------
 * File: mark-notifications-read.action.js
 *
 * Purpose: the signed-in user marks all their own notifications read
 * (dashboard bell → "Mark all as read").
 *
 * NOTE:
 * No Prisma queries here. Always acts on the session's own user id — the
 * client never says whose notifications to touch.
 * ----------------------------------
 */
"use server";

import { auth } from "@/auth";
import { errorResponse } from "@/lib/apiResponse";
import { markNotificationsRead } from "@/services/notification/notification.service";

export async function markNotificationsReadAction() {
  const session = await auth();
  if (!session?.user?.id) {
    return errorResponse("Please sign in again.");
  }
  return markNotificationsRead(session.user.id);
}
