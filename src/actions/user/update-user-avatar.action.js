/**
 * ----------------------------------
 * File: update-user-avatar.action.js
 *
 * Purpose: upload/replace a user's profile photo
 *
 * RESPONSIBILITIES:
 * - Authorize: anyone may change their OWN photo; changing someone else's
 *   needs MANAGE_USERS
 * - Update Avatar
 * - Revalidate the calling page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { errorResponse } from "@/lib/apiResponse";
import { currentUserHasPermission } from "@/lib/rbac";
import { updateUserAvatar } from "@/services/user/update-user-avatar.service";

async function canChangeAvatar(session, targetUserId) {
  if (!session?.user?.id) return false;
  if (session.user.id === targetUserId) return true;
  return currentUserHasPermission("MANAGE_USERS");
}

export async function updateUserAvatarAction(userId, revalidateTarget, file) {
  const session = await auth();
  if (!(await canChangeAvatar(session, userId))) {
    return errorResponse("You don't have permission to change this photo.");
  }

  const result = await updateUserAvatar(userId, file);
  // Only revalidate app paths (the client passes this in).
  if (result.success && typeof revalidateTarget === "string" && revalidateTarget.startsWith("/")) {
    revalidatePath(revalidateTarget);
  }

  return result;
}
