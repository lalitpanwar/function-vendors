/**
 * ----------------------------------
 * File: get-all-managers.service.js
 *
 * Purpose: show all employees eligible to manage a team (Admin/Executive)
 *
 * RESPONSIBILITIES:
 * - display all managers
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
import { MANAGER_ELIGIBLE_ROLES } from "@/lib/permissions";
import { findEmployeesByRoleCodes } from "@/repositories/employee/employee.repository";

export async function getAllManagers() {
  return findEmployeesByRoleCodes(MANAGER_ELIGIBLE_ROLES);
}
