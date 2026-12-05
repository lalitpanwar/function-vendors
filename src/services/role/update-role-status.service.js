/**
 * ----------------------------------
 * File: update-role-status.service.js
 *
 * Purpose: activate/deactivate a role
 *
 * RESPONSIBILITIES:
 * - Validate Role exists
 * - Block deactivating Super Admin (must always stay available)
 * - Update Role.isActive
 *
 * NOTE:
 * This does not remove the role from anyone who already has it (UserRole
 * rows are untouched) and nothing in the codebase currently checks
 * Role.isActive — it's a visibility/status flag on this list for now, not
 * an enforced access gate.
 *
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findRoleById, setRoleActive } from "@/repositories/role/role.repository";

const SUPER_ADMIN_CODE = "SUPER_ADMIN";

export async function changeRoleStatus(roleId, isActive) {
  const role = await findRoleById(roleId);
  if (!role) {
    return errorResponse("Role not found.");
  }

  if (role.code === SUPER_ADMIN_CODE && !isActive) {
    return errorResponse("Super Admin can't be deactivated.");
  }

  const updated = await setRoleActive(roleId, isActive);
  return successResponse(isActive ? "Role activated." : "Role deactivated.", updated);
}
