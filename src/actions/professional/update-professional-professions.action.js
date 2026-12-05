/**
 * ----------------------------------
 * File: update-professional-professions.action.js
 *
 * Purpose: replace a professional's assigned professions (trades)
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Professions
 * - Revalidate Professional Detail Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { errorResponse } from "@/lib/apiResponse";
import { requirePermission } from "@/lib/rbac";
import { updateProfessionalProfessions } from "@/services/professional/update-professional-professions.service";
import { professionalProfessionsSchema } from "@/validations/professional/professional-professions.schema";
import { ROUTES } from "@/lib/routes";
import { describeProfessions, logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function updateProfessionalProfessionsAction(professionalId, professions) {
  const denied = await requirePermission("MANAGE_PROFESSIONALS");
  if (denied) return denied;

  const validatedData = professionalProfessionsSchema.safeParse(professions);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid professions data.");
  }

  const result = await updateProfessionalProfessions(professionalId, validatedData.data);

  if (result.success) {
    await logProfessionalActivity(professionalId, "PROFESSIONS_UPDATED", `Professions: ${await describeProfessions(validatedData.data)}`);
    revalidatePath(ROUTES.manage.professionalDetail(professionalId));
  }

  return result;
}
