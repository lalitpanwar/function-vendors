/**
 * ----------------------------------
 * File: get-all-roles.service.js
 *
 * Purpose: show all roles
 *
 * RESPONSIBILITIES:
 * - display all roles
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
import { findAllRoles } from "@/repositories/role/role.repository";

export async function getAllRoles() {
  return await findAllRoles();
}
