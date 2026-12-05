/**
 * ----------------------------------
 * File: update-users-active.service.js
 *
 * Purpose: bulk activate/deactivate users (reversible — unlike a hard
 * delete, this just blocks/restores login; the account and its history
 * stay intact)
 *
 * RESPONSIBILITIES:
 * - Validate at least one id was given
 * - Update Users' Active Flag
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { updateUsersActiveFlag } from "@/repositories/user/user.repository";
import { findEmployeeUserIds } from "@/repositories/employee/employee.repository";

export async function updateUsersActive(ids, isActive) {
  if (!Array.isArray(ids) || ids.length === 0) {
    return errorResponse("No users selected.");
  }

  // Employees are excluded — their access is controlled from the Employees
  // page (Active/On Leave/Suspended/Terminated) so it can't drift out of
  // sync with this simpler isActive-only toggle.
  const employeeIds = await findEmployeeUserIds(ids);
  const plainUserIds = ids.filter((id) => !employeeIds.includes(id));

  if (plainUserIds.length === 0) {
    return errorResponse("Selected users are employees — change their status from the Employees page instead.");
  }

  const result = await updateUsersActiveFlag(plainUserIds, isActive);
  const verb = isActive ? "activated" : "deactivated";
  const skippedNote = employeeIds.length > 0 ? ` (${employeeIds.length} employee row(s) skipped)` : "";

  return successResponse(
    (result.count === 1 ? `1 user ${verb}.` : `${result.count} users ${verb}.`) + skippedNote,
    result
  );
}
