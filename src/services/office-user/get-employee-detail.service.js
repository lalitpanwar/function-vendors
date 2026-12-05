/**
 * ----------------------------------
 * File: get-employee-detail.service.js
 *
 * Purpose: show one employee's full profile (for the detail/edit page)
 *
 * RESPONSIBILITIES:
 * - Find Employee by id, with all related data
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { findEmployeeById } from "@/repositories/employee/employee.repository";

export async function getEmployeeDetail(id) {
  return findEmployeeById(id);
}
