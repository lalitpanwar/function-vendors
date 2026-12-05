/**
 * ----------------------------------
 * File: update-users-active.action.js
 *
 * Purpose: bulk activate/deactivate users from the manage panel (Users or
 * Employees list)
 *
 * RESPONSIBILITIES:
 * - Update Users' Active Flag
 * - Revalidate Affected Pages
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/rbac";
import { updateUsersActive } from "@/services/user/update-users-active.service";
import { ROUTES } from "@/lib/routes";
import { z } from "zod";
import { idListSchema, booleanSchema, parseArgs } from "@/validations/common/action-args.schema";

export async function updateUsersActiveAction(ids, isActive) {
  const denied = await requirePermission("MANAGE_USERS");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ ids: idListSchema, isActive: booleanSchema }), { ids, isActive });
  if (invalid) return invalid;

  const result = await updateUsersActive(ids, isActive);

  if (result.success) {
    revalidatePath(ROUTES.manage.users);
    revalidatePath(ROUTES.manage.employees);
    revalidatePath(ROUTES.manage.overview);
  }

  return result;
}
