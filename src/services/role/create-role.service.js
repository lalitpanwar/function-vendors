/**
 * ----------------------------------
 * File: create-role.service.js
 *
 * Purpose: add a new staff role (e.g. "Support")
 *
 * RESPONSIBILITIES:
 * - Validate code isn't already taken
 * - Create Role
 *
 * NOTE:
 * A brand-new role has no wired-up permissions anywhere in the app yet —
 * the codebase's authorization checks (STAFF_ROLES, MANAGER_ELIGIBLE_ROLES,
 * etc) are hardcoded to specific role codes. Creating a role here only adds
 * the record + makes it assignable; giving it real access requires adding
 * its code to the relevant check(s) in code.
 *
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { createRole, findRoleByCode } from "@/repositories/role/role.repository";

export async function addRole(data) {
  const existing = await findRoleByCode(data.code.trim());
  if (existing) {
    return errorResponse("This role code already exists.", {
      code: ["A role with this code already exists."],
    });
  }

  const role = await createRole({
    code: data.code.trim(),
    displayName: data.displayName.trim(),
    description: data.description || null,
    sortOrder: data.sortOrder ?? 0,
  });

  return successResponse("Role added.", role);
}
