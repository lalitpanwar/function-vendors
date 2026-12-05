/**
 * ----------------------------------
 * File: update-professional-service-areas.action.js
 *
 * Purpose: replace a professional's assigned service areas (localities/cities served)
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Service Areas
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
import { updateProfessionalServiceAreas } from "@/services/professional/update-professional-service-areas.service";
import { professionalServiceAreasSchema } from "@/validations/professional/professional-service-areas.schema";
import { ROUTES } from "@/lib/routes";
import { describeAreas, logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function updateProfessionalServiceAreasAction(professionalId, areas) {
  const denied = await requirePermission("MANAGE_PROFESSIONALS");
  if (denied) return denied;

  const validatedData = professionalServiceAreasSchema.safeParse(areas);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid service areas data.");
  }

  const result = await updateProfessionalServiceAreas(professionalId, validatedData.data);

  if (result.success) {
    await logProfessionalActivity(professionalId, "AREAS_UPDATED", `Service areas: ${await describeAreas(validatedData.data)}`);
    revalidatePath(ROUTES.manage.professionalDetail(professionalId));
  }

  return result;
}
