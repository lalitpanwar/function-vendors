/**
 * ----------------------------------
 * File: update-employee-status.action.js
 *
 * Purpose: change one or many employees' status from the manage panel
 *
 * RESPONSIBILITIES:
 * - Update Employee Status
 * - Revalidate Affected Pages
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
  changeEmployeeStatus,
  changeEmployeesStatus,
} from "@/services/office-user/update-employee-status.service";
import { z } from "zod";
import { idSchema, idListSchema, parseArgs } from "@/validations/common/action-args.schema";
import { EMPLOYEE_STATUS_LABEL } from "@/data/employee-status";

const employeeStatusSchema = z.enum(Object.keys(EMPLOYEE_STATUS_LABEL), { message: "Invalid status." });

function revalidateEmployeePages() {
  revalidatePath(ROUTES.manage.employees);
  revalidatePath(ROUTES.manage.users);
  revalidatePath(ROUTES.manage.overview);
}

export async function updateEmployeeStatusAction(userId, status) {
  const denied = await requirePermission("MANAGE_EMPLOYEES");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ userId: idSchema, status: employeeStatusSchema }), { userId, status });
  if (invalid) return invalid;

  const result = await changeEmployeeStatus(userId, status);
  if (result.success) revalidateEmployeePages();
  return result;
}

export async function updateEmployeesStatusAction(userIds, status) {
  const denied = await requirePermission("MANAGE_EMPLOYEES");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ userIds: idListSchema, status: employeeStatusSchema }), {
    userIds,
    status,
  });
  if (invalid) return invalid;

  const result = await changeEmployeesStatus(userIds, status);
  if (result.success) revalidateEmployeePages();
  return result;
}
