/**
 * ----------------------------------
 * File: update-professional-profile.action.js
 *
 * Purpose: edit a professional's basic profile via form
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Profile
 * - Revalidate Professional Detail Page + List
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { requirePermission } from "@/lib/rbac";
import { updateProfessionalBasicInfo } from "@/services/professional/update-professional-profile.service";
import { createProfessionalSchema } from "@/validations/professional/create-professional.schema";
import { ROUTES } from "@/lib/routes";
import { describeProfileChanges, logProfessionalActivity } from "@/services/professional/professional-activity.service";
import { findProfessionalById } from "@/repositories/professional/professional.repository";

export async function updateProfessionalProfileAction(professionalId, previousState, formData) {
  const denied = await requirePermission("MANAGE_PROFESSIONALS");
  if (denied) return denied;

  const data = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    bio: formData.get("bio"),
    experience: formData.get("experience"),
  };

  const validatedData = createProfessionalSchema.safeParse(data);
  if (!validatedData.success) {
    return validationResponse(getValidationErrors(validatedData.error));
  }

  const before = await findProfessionalById(professionalId);
  const result = await updateProfessionalBasicInfo(professionalId, validatedData.data);

  if (result.success) {
    const diff = before && describeProfileChanges({ ...before.user, bio: before.bio, experience: before.experience }, validatedData.data);
    if (diff) await logProfessionalActivity(professionalId, "PROFILE_UPDATED", diff.summary, { changes: diff.changes });
    revalidatePath(ROUTES.manage.professionalDetail(professionalId));
    revalidatePath(ROUTES.manage.professionals);
  }

  return result;
}
