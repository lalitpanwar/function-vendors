/**
 * -------------------------------
 * File: role-permission.repository.js
 *
 * Type: Mapping Table
 * Purpose: Database operations for RolePermission (which Permissions a Role has).
 *
 * RESPONSIBILITIES:
 * - Replace assigned Permissions for a Role (delete all, re-create from the given list)
 * - Check whether any of a set of Roles has a given Permission
 * - List every distinct Permission code granted to a set of Roles
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

//Does any role in this list of codes have this permission?
export async function roleCodesHavePermission(roleCodes, permissionCode) {
  const count = await prisma.rolePermission.count({
    where: {
      permission: { code: permissionCode, isActive: true },
      role: { code: { in: roleCodes }, isActive: true },
    },
  });
  return count > 0;
}

//Every distinct Permission code granted to any role in this list (e.g. for nav-item visibility)
export async function findPermissionCodesForRoles(roleCodes) {
  if (!roleCodes || roleCodes.length === 0) return [];

  const rolePermissions = await prisma.rolePermission.findMany({
    where: {
      permission: { isActive: true },
      role: { code: { in: roleCodes }, isActive: true },
    },
    select: { permission: { select: { code: true } } },
  });

  return [...new Set(rolePermissions.map((rp) => rp.permission.code))];
}

//Replace all Permissions assigned to a Role with the given list in one go
export async function setRolePermissions(roleId, permissionIds, client = prisma) {
  await client.rolePermission.deleteMany({ where: { roleId } });

  if (permissionIds.length === 0) return [];

  await client.rolePermission.createMany({
    data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
  });

  return client.rolePermission.findMany({ where: { roleId } });
}
