/**
 * -------------------------------
 * File: permission.repository.js
 *
 * Purpose: Database operations for Permission (the master capability list).
 *
 * RESPONSIBILITIES:
 * - Find Active Permissions
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findActivePermissions() {
  return prisma.permission.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}
