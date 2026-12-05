/**
 * ----------------------------------
 * File: update-user-avatar.action.js
 *
 * Purpose: upload/replace a user's profile photo
 *
 * RESPONSIBILITIES:
 * - Authorize: anyone may change their OWN photo; changing someone else's
 *   needs the permission that manages that kind of account
 *   (professional → MANAGE_PROFESSIONALS, employee → MANAGE_EMPLOYEES,
 *   anyone else → MANAGE_USERS)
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
import { findEmployeeByUserID } from "@/repositories/employee/employee.repository";
import { findProfessionalByUserId } from "@/repositories/professional/professional.repository";
import { updateUserAvatar } from "@/services/user/update-user-avatar.service";
import { logProfessionalActivity } from "@/services/professional/professional-activity.service";

async function canChangeAvatar(session, targetUserId) {
  if (!session?.user?.id) return false;
  if (session.user.id === targetUserId) return true;

  const [professional, employee] = await Promise.all([
    findProfessionalByUserId(targetUserId),
    findEmployeeByUserID(targetUserId),
  ]);
  const permission = professional ? "MANAGE_PROFESSIONALS" : employee ? "MANAGE_EMPLOYEES" : "MANAGE_USERS";
  return currentUserHasPermission(permission);
}

export async function updateUserAvatarAction(userId, revalidateTarget, file) {
  const session = await auth();
  if (!(await canChangeAvatar(session, userId))) {
    return errorResponse("You don't have permission to change this photo.");
  }

  const result = await updateUserAvatar(userId, file);
  if (result.success) {
    const professional = await findProfessionalByUserId(userId);
    if (professional) await logProfessionalActivity(professional.id, "PHOTO_UPDATED", "Profile photo changed");
  }

  // Only revalidate app paths (the client passes this in).
  if (result.success && typeof revalidateTarget === "string" && revalidateTarget.startsWith("/")) {
    revalidatePath(revalidateTarget);
  }

  return result;
}
