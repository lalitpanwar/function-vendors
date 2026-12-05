/**
 * ----------------------------------
 * File: update-employee-status.service.js
 *
 * Purpose: change one or many employees' status (Active/On Leave/Suspended/Terminated)
 *
 * RESPONSIBILITIES:
 * - Validate Status
 * - Find Employee (single-row path)
 * - Update Employee Status + keep User.isActive in sync (one transaction)
 * - On Terminated: also unassign their staff role (User + Employee record
 *   stay — only the role goes — so the same person can be re-hired or take
 *   on a different role later without losing their account history)
 * - Block Terminated while the employee still has professionals assigned
 *   (they must be reassigned first — never auto-unassigned)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import {
  findEmployeeByUserID,
  updateEmployeeStatus,
  updateEmployeesStatus,
} from "@/repositories/employee/employee.repository";
import { updateUserRecord, updateUsersActiveFlag } from "@/repositories/user/user.repository";
import { deleteUserRolesByCode } from "@/repositories/user-role/user-role.repository";
import { findProfessionalsAssignedToUsers } from "@/repositories/professional/professional.repository";
import { CREATABLE_EMPLOYEE_ROLES } from "./create-employee.service";

export const VALID_EMPLOYEE_STATUSES = ["ACTIVE", "ON_LEAVE", "SUSPENDED", "TERMINATED"];

const STATUS_MESSAGE = {
  ACTIVE: "activated",
  ON_LEAVE: "marked as on leave",
  SUSPENDED: "suspended",
  TERMINATED: "terminated",
};

const MAX_LISTED_PROFESSIONALS = 5;

// Terminating someone who still owns professional profiles would leave those
// profiles with nobody responsible for them — refuse, and say who to reassign.
async function terminationBlocker(userIds) {
  const assigned = await findProfessionalsAssignedToUsers(userIds);
  if (assigned.length === 0) return null;

  const listed = assigned
    .slice(0, MAX_LISTED_PROFESSIONALS)
    .map((p) => `${p.user?.name || "Unnamed"} (${p.professionalCode})`)
    .join(", ");
  const more = assigned.length > MAX_LISTED_PROFESSIONALS ? ` and ${assigned.length - MAX_LISTED_PROFESSIONALS} more` : "";
  const owners = [...new Set(assigned.map((p) => p.assignedEmployee?.user?.name).filter(Boolean))].join(", ");

  return errorResponse(
    `Can't terminate ${owners || "this employee"} — ${assigned.length} professional${assigned.length === 1 ? " is" : "s are"} still assigned: ${listed}${more}. Reassign them first ("Assigned Professionals" → Move all, on the employee page).`
  );
}

//Single employee
export async function changeEmployeeStatus(userId, status) {
  if (!VALID_EMPLOYEE_STATUSES.includes(status)) {
    return errorResponse("Invalid status.");
  }

  const employee = await findEmployeeByUserID(userId);
  if (!employee) {
    return errorResponse("Employee not found.");
  }

  if (status === "TERMINATED") {
    const blocked = await terminationBlocker([userId]);
    if (blocked) return blocked;
  }

  const updatedEmployee = await prisma.$transaction(async (tx) => {
    const result = await updateEmployeeStatus(userId, status, tx);

    // ACTIVE restores login; On Leave/Suspended/Terminated all block it —
    // the difference is only Terminated also removes the role below.
    await updateUserRecord(userId, { isActive: status === "ACTIVE" }, tx);

    if (status === "TERMINATED") {
      await deleteUserRolesByCode(userId, CREATABLE_EMPLOYEE_ROLES, tx);
    }

    return result;
  });

  return successResponse(`Employee ${STATUS_MESSAGE[status]}.`, updatedEmployee);
}

//Bulk — same rules as the single-row version, applied to many at once.
//Terminate is included deliberately (not held back to per-row-only); the
//ConfirmDialog in front of it is the safety net.
export async function changeEmployeesStatus(userIds, status) {
  if (!VALID_EMPLOYEE_STATUSES.includes(status)) {
    return errorResponse("Invalid status.");
  }
  if (!Array.isArray(userIds) || userIds.length === 0) {
    return errorResponse("No employees selected.");
  }

  if (status === "TERMINATED") {
    const blocked = await terminationBlocker(userIds);
    if (blocked) return blocked;
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = await updateEmployeesStatus(userIds, status, tx);
    await updateUsersActiveFlag(userIds, status === "ACTIVE", tx);

    if (status === "TERMINATED") {
      await deleteUserRolesByCode(userIds, CREATABLE_EMPLOYEE_ROLES, tx);
    }

    return updated;
  });

  const verb = STATUS_MESSAGE[status];
  return successResponse(
    result.count === 1 ? `1 employee ${verb}.` : `${result.count} employees ${verb}.`,
    result
  );
}
