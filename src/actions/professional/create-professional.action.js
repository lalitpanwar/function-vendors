/**
 * ----------------------------------
 * File: create-professional.action.js
 *
 * Purpose: create new professional record via form
 *
 * RESPONSIBILITIES:
 * - Identify the acting employee (session -> Employee)
 * - Validate Data
 * - Return Validation Error
 * - Create New Professional
 * - Revalidate Professionals List
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { errorResponse, validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { requirePermission } from "@/lib/rbac";
import { findEmployeeByUserID } from "@/repositories/employee/employee.repository";
import { createProfessionalAccount } from "@/services/professional/create-professional.service";
import { createProfessionalSchema } from "@/validations/professional/create-professional.schema";
import { ROUTES } from "@/lib/routes";
import { logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function createProfessionalAction(previousState, formData) {
  const denied = await requirePermission("MANAGE_PROFESSIONALS");
  if (denied) return denied;

  const session = await auth();

  const actingEmployee = await findEmployeeByUserID(session.user.id);
  if (!actingEmployee) {
    return errorResponse("Only staff with an employee record can create professionals.");
  }

  const data = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    bio: formData.get("bio"),
    experience: formData.get("experience"),
  };

  const validatedData = createProfessionalSchema.safeParse(data);

  // Echo the typed values back on failure so the form doesn't wipe them.
  if (!validatedData.success) {
    return { ...validationResponse(getValidationErrors(validatedData.error)), values: data };
  }

  const result = await createProfessionalAccount(validatedData.data, actingEmployee.id);
  if (!result.success) {
    return { ...result, values: data };
  }

  await logProfessionalActivity(result.data.id, "CREATED", `Profile created for ${validatedData.data.name} (${validatedData.data.phone})`);
  revalidatePath(ROUTES.manage.professionals);

  return result;
}
