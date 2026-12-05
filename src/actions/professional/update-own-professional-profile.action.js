/**
 * ----------------------------------
 * File: update-own-professional-profile.action.js
 *
 * Purpose: a Professional edits their own basic profile via form
 *
 * RESPONSIBILITIES:
 * - Require the acting user owns this Professional record
 * - Validate Data
 * - Update Profile
 * - Revalidate Dashboard
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { requireOwnProfessional } from "@/lib/own-professional";
import { findUserByID } from "@/repositories/user/user.repository";
import { updateProfessionalBasicInfo } from "@/services/professional/update-professional-profile.service";
import { createProfessionalSchema } from "@/validations/professional/create-professional.schema";
import { ROUTES } from "@/lib/routes";
import { describeProfileChanges, logProfessionalActivity } from "@/services/professional/professional-activity.service";
import { findProfessionalById } from "@/repositories/professional/professional.repository";

export async function updateOwnProfessionalProfileAction(professionalId, previousState, formData) {
  const { denied, professional } = await requireOwnProfessional(professionalId);
  if (denied) return denied;

  // The phone is the professional's OTP login identity: never take it from
  // the form (the field is read-only in the UI, but a crafted request could
  // still send one) — always keep the number already on the account.
  const ownUser = await findUserByID(professional.userId);

  const data = {
    name: formData.get("name"),
    phone: ownUser?.phone,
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
    revalidatePath(ROUTES.professional.overview);
    revalidatePath(ROUTES.professional.profile);
  }

  return result;
}
