/**
 * ----------------------------------
 * File: update-employee-areas.service.js
 *
 * Purpose: replace which states/cities/localities an employee covers
 *
 * RESPONSIBILITIES:
 * - Validate Employee Exists
 * - Replace assigned Areas
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findEmployeeById } from "@/repositories/employee/employee.repository";
import { setEmployeeAreas } from "@/repositories/employee/employee-area.repository";

export async function updateEmployeeAreas(employeeId, areas) {
  const employee = await findEmployeeById(employeeId);
  if (!employee) {
    return errorResponse("Employee not found.");
  }

  const updated = await setEmployeeAreas(employeeId, Array.isArray(areas) ? areas : []);
  return successResponse("Assigned areas updated.", updated);
}
