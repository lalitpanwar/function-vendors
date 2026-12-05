/**
 * ----------------------------------
 * File: update-own-professional-services.action.js
 *
 * Purpose: a Professional replaces their own assigned catalog services (with price)
 *
 * RESPONSIBILITIES:
 * - Require the acting user owns this Professional record
 * - Validate Data
 * - Update Services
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
import { updateProfessionalServices } from "@/services/professional/update-professional-services.service";
import { professionalServicesSchema } from "@/validations/professional/professional-services.schema";
import { ROUTES } from "@/lib/routes";
import { describeServices, logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function updateOwnProfessionalServicesAction(professionalId, services) {
  const { denied } = await requireOwnProfessional(professionalId);
  if (denied) return denied;

  const validatedData = professionalServicesSchema.safeParse(services);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid services data.");
  }

  const result = await updateProfessionalServices(professionalId, validatedData.data);

  if (result.success) {
    await logProfessionalActivity(professionalId, "SERVICES_UPDATED", `Work & prices: ${await describeServices(validatedData.data)}`);
    revalidatePath(ROUTES.professional.overview);
    revalidatePath(ROUTES.professional.profile);
  }

  return result;
}
