/**
 * ----------------------------------
 * File: update-role-permissions.service.js
 *
 * Purpose: set which Permissions a Role has (replace-all)
 *
 * RESPONSIBILITIES:
 * - Validate Role exists
 * - Block changing Super Admin's permissions (always has every permission)
 * - Block assigning manage-panel permissions to a non-staff role (Professional/
 *   Customer aren't Employees and never reach /manage — see rbac.js)
 * - Replace RolePermission rows
 *
 * NOTE:
 * Every action under /manage checks these live via requirePermission() in
 * lib/rbac.js — see docs/authentication/02-role-permission.md.
 *
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { STAFF_ROLES } from "@/middleware/role";
import { findRoleById } from "@/repositories/role/role.repository";
import { setRolePermissions } from "@/repositories/role/role-permission.repository";

const SUPER_ADMIN_CODE = "SUPER_ADMIN";

export async function updateRolePermissions(roleId, permissionIds) {
  const role = await findRoleById(roleId);
  if (!role) {
    return errorResponse("Role not found.");
  }

  if (role.code === SUPER_ADMIN_CODE) {
    return errorResponse("Super Admin always has every permission — this can't be changed.");
  }

  if (!STAFF_ROLES.includes(role.code)) {
    return errorResponse("Only staff roles can be given manage-panel permissions.");
  }

  await setRolePermissions(roleId, permissionIds);
  return successResponse("Permissions updated.");
}
