/**
 * ----------------------------------
 * File: update-professional-professions.service.js
 *
 * Purpose: replace which professions (trades) a professional practices
 *
 * RESPONSIBILITIES:
 * - Validate Professional Exists
 * - Validate at least one profession selected
 * - Replace assigned Professions
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findProfessionalById } from "@/repositories/professional/professional.repository";
import { setProfessionalProfessions } from "@/repositories/professional/professional-profession.repository";

export async function updateProfessionalProfessions(professionalId, professions) {
  const professional = await findProfessionalById(professionalId);
  if (!professional) {
    return errorResponse("Professional not found.");
  }

  if (!Array.isArray(professions) || professions.length === 0) {
    return errorResponse("Select at least one profession.");
  }

  const updated = await setProfessionalProfessions(professionalId, professions);
  return successResponse("Professions updated.", updated);
}
