/**
 * ----------------------------------
 * File: update-user.service.js
 *
 * Purpose: update existing user
 *
 * RESPONSIBILITIES:
 * - User Exists
 * - Update User
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findUserByID, updateUserRecord } from "@/repositories/user/user.repository";

//Activate / Deactivate User
export async function updateUserStatus(userId, isActive) {
  const user = await findUserByID(userId);
  if (!user) {
    return errorResponse("User not found.");
  }

  const updatedUser = await updateUserRecord(userId, { isActive });

  return successResponse(
    isActive ? "User activated." : "User deactivated.",
    updatedUser
  );
}
