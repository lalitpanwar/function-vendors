/**
 * ----------------------------------
 * File: update-role-permissions.action.js
 *
 * Purpose: set which Permissions a Role has
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Role Permissions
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
import { updateRolePermissions } from "@/services/role/update-role-permissions.service";
import { updateRolePermissionsSchema } from "@/validations/role/update-role-permissions.schema";
import { ROUTES } from "@/lib/routes";

export async function updateRolePermissionsAction(roleId, permissionIds) {
  const denied = await requirePermission("MANAGE_ROLES");
  if (denied) return denied;

  const validatedData = updateRolePermissionsSchema.safeParse(permissionIds);
  if (!validatedData.success) {
    return errorResponse("Invalid data.");
  }

  const result = await updateRolePermissions(roleId, validatedData.data);

  if (result.success) {
    revalidatePath(ROUTES.manage.roles);
  }

  return result;
}
