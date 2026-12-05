/**
 * ----------------------------------
 * File: update-own-professional-professions.action.js
 *
 * Purpose: a Professional replaces their own assigned professions (trades)
 *
 * RESPONSIBILITIES:
 * - Require the acting user owns this Professional record
 * - Validate Data
 * - Update Professions
 * - Revalidate Dashboard
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { errorResponse } from "@/lib/apiResponse";
import { requireOwnProfessional } from "@/lib/own-professional";
import { updateProfessionalProfessions } from "@/services/professional/update-professional-professions.service";
import { professionalProfessionsSchema } from "@/validations/professional/professional-professions.schema";
import { ROUTES } from "@/lib/routes";
import { describeProfessions, logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function updateOwnProfessionalProfessionsAction(professionalId, professions) {
  const { denied } = await requireOwnProfessional(professionalId);
  if (denied) return denied;

  const validatedData = professionalProfessionsSchema.safeParse(professions);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid professions data.");
  }

  const result = await updateProfessionalProfessions(professionalId, validatedData.data);

  if (result.success) {
    await logProfessionalActivity(professionalId, "PROFESSIONS_UPDATED", `Professions: ${await describeProfessions(validatedData.data)}`);
    revalidatePath(ROUTES.professional.overview);
    revalidatePath(ROUTES.professional.profile);
  }

  return result;
}
