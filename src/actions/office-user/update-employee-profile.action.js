/**
 * ----------------------------------
 * File: update-employee-profile.action.js
 *
 * Purpose: edit an employee's basic profile via form
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Profile
 * - Revalidate Employee Detail Page + List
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
import { updateEmployeeBasicInfo } from "@/services/office-user/update-employee-profile.service";
import { updateEmployeeProfileSchema } from "@/validations/office-user/update-employee-profile.schema";
import { ROUTES } from "@/lib/routes";
import { sendStaffVerificationEmail } from "@/services/auth/staff-account-email.service";

export async function updateEmployeeProfileAction(employeeId, previousState, formData) {
  const denied = await requirePermission("MANAGE_EMPLOYEES");
  if (denied) return denied;

  const data = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    joiningDate: formData.get("joiningDate"),
    managerId: formData.get("managerId"),
  };

  const validatedData = updateEmployeeProfileSchema.safeParse(data);
  if (!validatedData.success) {
    return validationResponse(getValidationErrors(validatedData.error));
  }

  const session = await auth();
  const result = await updateEmployeeBasicInfo(employeeId, validatedData.data, await getLiveRoles());

  if (result.success) {
    revalidatePath(ROUTES.manage.employeeDetail(employeeId));
    revalidatePath(ROUTES.manage.employees);
    if (result.data?.emailChanged) {
      try {
        await sendStaffVerificationEmail(result.data.userId);
      } catch (error) {
        console.error("Verification email after email change failed:", error?.message ?? error);
      }
    }
  }

  return result;
}
