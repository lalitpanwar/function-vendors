/**
 * ----------------------------------
 * File: create-employee.action.js
 *
 * Purpose: create new employee record via form
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Return Validation Error
 * - Create New Employee
 * - Revalidate Employees List
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { getLiveRoles } from "@/lib/rbac";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { requirePermission } from "@/lib/rbac";
import { createEmployeeAccount } from "@/services/office-user/create-employee.service";
import { createEmployeeSchema } from "@/validations/office-user/create-employee.schema";
import { ROUTES } from "@/lib/routes";
import { sendStaffVerificationEmail } from "@/services/auth/staff-account-email.service";

export async function createEmployeeAction(previousState, formData) {
  const denied = await requirePermission("MANAGE_EMPLOYEES");
  if (denied) return denied;

  const data = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    password: formData.get("password"),
    joiningDate: formData.get("joiningDate"),
    roleCode: formData.get("roleCode"),
    managerId: formData.get("managerId"),
  };

  const validatedData = createEmployeeSchema.safeParse(data);

  if (!validatedData.success) {
    return validationResponse(getValidationErrors(validatedData.error));
  }

  const session = await auth();
  const result = await createEmployeeAccount(validatedData.data, await getLiveRoles());

  if (result.success) {
    revalidatePath(ROUTES.manage.employees);
    try {
      await sendStaffVerificationEmail(result.data.userId);
    } catch (error) {
      console.error("Verification email for new employee failed:", error?.message ?? error);
    }
  }

  return result;
}
