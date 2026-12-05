/**
 * ----------------------------------
 * File: update-professional-services.action.js
 *
 * Purpose: replace a professional's assigned catalog services (with price)
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Services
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
import { updateProfessionalServices } from "@/services/professional/update-professional-services.service";
import { professionalServicesSchema } from "@/validations/professional/professional-services.schema";
import { ROUTES } from "@/lib/routes";
import { describeServices, logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function updateProfessionalServicesAction(professionalId, services) {
  const denied = await requirePermission("MANAGE_PROFESSIONALS");
  if (denied) return denied;

  const validatedData = professionalServicesSchema.safeParse(services);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid services data.");
  }

  const result = await updateProfessionalServices(professionalId, validatedData.data);

  if (result.success) {
    await logProfessionalActivity(professionalId, "SERVICES_UPDATED", `Work & prices: ${await describeServices(validatedData.data)}`);
    revalidatePath(ROUTES.manage.professionalDetail(professionalId));
  }

  return result;
}
