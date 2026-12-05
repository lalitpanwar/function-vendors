/**
 * ----------------------------------
 * File: update-professional-service-areas.service.js
 *
 * Purpose: replace which localities/cities a professional serves
 *
 * RESPONSIBILITIES:
 * - Validate Professional Exists
 * - Validate at least one area selected
 * - Replace assigned Service Areas
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findProfessionalById } from "@/repositories/professional/professional.repository";
import { setProfessionalServiceAreas } from "@/repositories/professional/professional-service-area.repository";

export async function updateProfessionalServiceAreas(professionalId, areas) {
  const professional = await findProfessionalById(professionalId);
  if (!professional) {
    return errorResponse("Professional not found.");
  }

  if (!Array.isArray(areas) || areas.length === 0) {
    return errorResponse("Select at least one service area.");
  }

  const updated = await setProfessionalServiceAreas(professionalId, areas);
  return successResponse("Service areas updated.", updated);
}
