/**
 * ----------------------------------
 * File: create-role.action.js
 *
 * Purpose: add a new staff role
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Create Role
 * - Revalidate Roles Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { errorResponse } from "@/lib/apiResponse";
import { requirePermission } from "@/lib/rbac";
import { addRole } from "@/services/role/create-role.service";
import { createRoleSchema } from "@/validations/role/create-role.schema";
import { ROUTES } from "@/lib/routes";

export async function createRoleAction(data) {
  const denied = await requirePermission("MANAGE_ROLES");
  if (denied) return denied;

  const validatedData = createRoleSchema.safeParse(data);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid data.");
  }

  const result = await addRole(validatedData.data);

  if (result.success) {
    revalidatePath(ROUTES.manage.roles);
  }

  return result;
}
