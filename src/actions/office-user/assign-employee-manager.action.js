/**
 * ----------------------------------
 * File: assign-employee-manager.action.js
 *
 * Purpose: add/remove employees from a manager's team
 *
 * RESPONSIBILITIES:
 * - Require the ASSIGN_MANAGER permission
 * - Assign / Remove
 * - Revalidate affected Employee Detail Pages + List
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/rbac";
import { ROUTES } from "@/lib/routes";
import {
  assignEmployeesToManager,
  removeEmployeeFromManager,
} from "@/services/office-user/assign-employee-manager.service";
import { z } from "zod";
import { idSchema, idListSchema, parseArgs } from "@/validations/common/action-args.schema";

export async function assignEmployeesToManagerAction(managerId, employeeIds) {
  const denied = await requirePermission("ASSIGN_MANAGER");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ managerId: idSchema, employeeIds: idListSchema }), {
    managerId,
    employeeIds,
  });
  if (invalid) return invalid;

  const result = await assignEmployeesToManager(managerId, employeeIds);

  if (result.success) {
    revalidatePath(ROUTES.manage.employeeDetail(managerId));
    employeeIds.forEach((employeeId) => revalidatePath(ROUTES.manage.employeeDetail(employeeId)));
    revalidatePath(ROUTES.manage.employees);
  }

  return result;
}

export async function removeEmployeeFromManagerAction(employeeId, managerId) {
  const denied = await requirePermission("ASSIGN_MANAGER");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ employeeId: idSchema, managerId: idSchema.optional().nullable() }), {
    employeeId,
    managerId,
  });
  if (invalid) return invalid;

  const result = await removeEmployeeFromManager(employeeId);

  if (result.success) {
    revalidatePath(ROUTES.manage.employeeDetail(employeeId));
    if (managerId) revalidatePath(ROUTES.manage.employeeDetail(managerId));
    revalidatePath(ROUTES.manage.employees);
  }

  return result;
}
