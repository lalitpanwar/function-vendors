/**
 * ----------------------------------
 * File: update-own-professional-service-areas.action.js
 *
 * Purpose: a Professional replaces their own service areas (localities/cities served)
 *
 * RESPONSIBILITIES:
 * - Require the acting user owns this Professional record
 * - Validate Data
 * - Update Service Areas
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
import { updateProfessionalServiceAreas } from "@/services/professional/update-professional-service-areas.service";
import { professionalServiceAreasSchema } from "@/validations/professional/professional-service-areas.schema";
import { ROUTES } from "@/lib/routes";
import { describeAreas, logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function updateOwnProfessionalServiceAreasAction(professionalId, areas) {
  const { denied } = await requireOwnProfessional(professionalId);
  if (denied) return denied;

  const validatedData = professionalServiceAreasSchema.safeParse(areas);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid service areas data.");
  }

  const result = await updateProfessionalServiceAreas(professionalId, validatedData.data);

  if (result.success) {
    await logProfessionalActivity(professionalId, "AREAS_UPDATED", `Service areas: ${await describeAreas(validatedData.data)}`);
    revalidatePath(ROUTES.professional.overview);
    revalidatePath(ROUTES.professional.profile);
  }

  return result;
}
