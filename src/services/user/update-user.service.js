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
import { findEmployeeByUserID } from "@/repositories/employee/employee.repository";

//Activate / Deactivate User
export async function updateUserStatus(userId, isActive) {
  const user = await findUserByID(userId);
  if (!user) {
    return errorResponse("User not found.");
  }

  // Employees have their own Active/On Leave/Suspended/Terminated status —
  // that's the one place their access is controlled from, so it never
  // drifts out of sync with this simpler isActive-only toggle.
  const employee = await findEmployeeByUserID(userId);
  if (employee) {
    return errorResponse("This user is an employee — change their status from the Employees page instead.");
  }

  const updatedUser = await updateUserRecord(userId, { isActive });

  return successResponse(
    isActive ? "User activated." : "User deactivated.",
    updatedUser
  );
}
