/**
 * ----------------------------------
 * File: get-all-employees.service.js
 *
 * Purpose: show all employees
 *
 * RESPONSIBILITIES:
 * - display all employees
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
import { findEmployees } from "@/repositories/employee/employee.repository";

export async function getAllEmployees() {
  return await findEmployees();
}
