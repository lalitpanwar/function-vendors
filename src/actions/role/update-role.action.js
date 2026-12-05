/**
 * ----------------------------------
 * File: update-role.action.js
 *
 * Purpose: edit an existing role's display name/description/sort order
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Role
 * - Revalidate Roles Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { errorResponse } from "@/lib/apiResponse";
import { requirePermission } from "@/lib/rbac";
import { editRole } from "@/services/role/update-role.service";
import { updateRoleSchema } from "@/validations/role/update-role.schema";
import { ROUTES } from "@/lib/routes";

export async function updateRoleAction(roleId, data) {
  const denied = await requirePermission("MANAGE_ROLES");
  if (denied) return denied;

  const validatedData = updateRoleSchema.safeParse(data);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid data.");
  }

  const result = await editRole(roleId, validatedData.data);

  if (result.success) {
    revalidatePath(ROUTES.manage.roles);
  }

  return result;
}
