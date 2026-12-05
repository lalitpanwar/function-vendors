/**
 * ----------------------------------
 * File: update-role.service.js
 *
 * Purpose: edit an existing role's display name/description/sort order
 * (code is immutable — see update-role.schema.js)
 *
 * RESPONSIBILITIES:
 * - Validate Role exists
 * - Update Role
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findRoleById, updateRole } from "@/repositories/role/role.repository";

export async function editRole(roleId, data) {
  const role = await findRoleById(roleId);
  if (!role) {
    return errorResponse("Role not found.");
  }

  const updated = await updateRole(roleId, {
    displayName: data.displayName.trim(),
    description: data.description || null,
    sortOrder: data.sortOrder ?? role.sortOrder,
  });

  return successResponse("Role updated.", updated);
}
