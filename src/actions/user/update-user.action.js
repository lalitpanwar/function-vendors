/**
 * ----------------------------------
 * File: update-user.action.js
 *
 * Purpose: activate/deactivate a user from the manage panel
 *
 * RESPONSIBILITIES:
 * - Update User Status
 * - Revalidate Affected Pages
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/rbac";
import { updateUserStatus } from "@/services/user/update-user.service";
import { ROUTES } from "@/lib/routes";
import { z } from "zod";
import { idSchema, booleanSchema, parseArgs } from "@/validations/common/action-args.schema";

export async function updateUserStatusAction(userId, isActive) {
  const denied = await requirePermission("MANAGE_USERS");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ userId: idSchema, isActive: booleanSchema }), { userId, isActive });
  if (invalid) return invalid;

  const result = await updateUserStatus(userId, isActive);

  if (result.success) {
    revalidatePath(ROUTES.manage.users);
    revalidatePath(ROUTES.manage.overview);
  }

  return result;
}
