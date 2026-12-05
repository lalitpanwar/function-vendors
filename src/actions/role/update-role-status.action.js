/**
 * ----------------------------------
 * File: update-role-status.action.js
 *
 * Purpose: activate/deactivate a role
 *
 * RESPONSIBILITIES:
 * - Change Role Status
 * - Revalidate Roles Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/rbac";
import { changeRoleStatus } from "@/services/role/update-role-status.service";
import { ROUTES } from "@/lib/routes";
import { z } from "zod";
import { idSchema, booleanSchema, parseArgs } from "@/validations/common/action-args.schema";

export async function updateRoleStatusAction(roleId, isActive) {
  const denied = await requirePermission("MANAGE_ROLES");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ roleId: idSchema, isActive: booleanSchema }), { roleId, isActive });
  if (invalid) return invalid;

  const result = await changeRoleStatus(roleId, isActive);

  if (result.success) {
    revalidatePath(ROUTES.manage.roles);
  }

  return result;
}
