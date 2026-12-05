/**
 * ----------------------------------
 * File: get-all-permissions.service.js
 *
 * Purpose: show all active permissions (master list, for the Roles page's
 * permission-assignment UI)
 *
 * RESPONSIBILITIES:
 * - display all active permissions
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
import { findActivePermissions } from "@/repositories/permission/permission.repository";

export async function getAllPermissions() {
  return await findActivePermissions();
}
