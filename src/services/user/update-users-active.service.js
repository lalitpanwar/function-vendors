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

export async function updateUsersActive(ids, isActive) {
  if (!Array.isArray(ids) || ids.length === 0) {
    return errorResponse("No users selected.");
  }

  const result = await updateUsersActiveFlag(ids, isActive);
  const verb = isActive ? "activated" : "deactivated";

  return successResponse(
    result.count === 1 ? `1 user ${verb}.` : `${result.count} users ${verb}.`,
    result
  );
}
