/**
 * ----------------------------------
 * File: assign-employee-manager.service.js
 *
 * Purpose: assign one or many employees to report to a manager ("Add Team")
 *
 * RESPONSIBILITIES:
 * - Validate the manager exists, holds an eligible role (Admin/Executive), and is Active
 * - Validate none of the employees is the manager themselves
 * - Validate every employee being added is Active (not on leave/suspended/terminated)
 * - Update each employee's managerId
 *
 * NOTE:
 * Whether the acting user may assign managers at all is checked one layer up,
 * in the action (requirePermission("ASSIGN_MANAGER")) — not here.
 *
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { isManagerEligible } from "@/lib/permissions";
import { findEmployeeById, updateEmployeeDetails } from "@/repositories/employee/employee.repository";

export async function assignEmployeesToManager(managerId, employeeIds) {
  if (!Array.isArray(employeeIds) || employeeIds.length === 0) {
    return errorResponse("Select at least one employee to add.");
  }

  if (employeeIds.includes(managerId)) {
    return errorResponse("An employee can't be their own manager.");
  }

  const manager = await findEmployeeById(managerId);
  if (!manager) {
    return errorResponse("Manager not found.");
  }

  const managerRoleCodes = manager.user?.roles?.map((userRole) => userRole.role.code) || [];
  if (!isManagerEligible(managerRoleCodes)) {
    return errorResponse("This employee's role isn't eligible to manage a team.");
  }

  if (manager.status !== "ACTIVE") {
    return errorResponse("This employee isn't active, so they can't take on a team right now.");
  }

  const employees = await Promise.all(employeeIds.map((employeeId) => findEmployeeById(employeeId)));

  const missing = employees.some((employee) => !employee);
  if (missing) {
    return errorResponse("One of the selected employees no longer exists.");
  }
  const notActive = employees.filter((employee) => employee.status !== "ACTIVE");
  if (notActive.length > 0) {
    return errorResponse(
      notActive.length === 1
        ? `${notActive[0].user?.name || "That employee"} isn't active and can't be added to a team.`
        : "Some selected employees aren't active and can't be added to a team."
    );
  }

  await Promise.all(employeeIds.map((employeeId) => updateEmployeeDetails(employeeId, { managerId })));

  return successResponse(
    employeeIds.length === 1 ? "1 employee added to the team." : `${employeeIds.length} employees added to the team.`
  );
}

export async function removeEmployeeFromManager(employeeId) {
  await updateEmployeeDetails(employeeId, { managerId: null });
  return successResponse("Removed from the team.");
}
