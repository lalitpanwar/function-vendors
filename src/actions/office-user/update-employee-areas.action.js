/**
 * ----------------------------------
 * File: update-employee-areas.action.js
 *
 * Purpose: replace an employee's assigned coverage areas
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Areas
 * - Revalidate Employee Detail Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { errorResponse } from "@/lib/apiResponse";
import { requirePermission } from "@/lib/rbac";
import { updateEmployeeAreas } from "@/services/office-user/update-employee-areas.service";
import { employeeAreasSchema } from "@/validations/office-user/employee-areas.schema";
import { ROUTES } from "@/lib/routes";

export async function updateEmployeeAreasAction(employeeId, areas) {
  const denied = await requirePermission("MANAGE_EMPLOYEES");
  if (denied) return denied;

  const validatedData = employeeAreasSchema.safeParse(areas);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid areas data.");
  }

  const result = await updateEmployeeAreas(employeeId, validatedData.data);

  if (result.success) {
    revalidatePath(ROUTES.manage.employeeDetail(employeeId));
  }

  return result;
}
