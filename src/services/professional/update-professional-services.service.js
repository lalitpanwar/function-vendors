/**
 * ----------------------------------
 * File: update-professional-services.service.js
 *
 * Purpose: replace which catalog services a professional offers (with price)
 *
 * RESPONSIBILITIES:
 * - Validate Professional Exists
 * - Replace assigned Services
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findProfessionalById } from "@/repositories/professional/professional.repository";
import { setProfessionalServices } from "@/repositories/professional/professional-service.repository";

export async function updateProfessionalServices(professionalId, services) {
  const professional = await findProfessionalById(professionalId);
  if (!professional) {
    return errorResponse("Professional not found.");
  }

  const updated = await setProfessionalServices(professionalId, Array.isArray(services) ? services : []);

  // price is a Prisma Decimal (class instance) — not serializable back to
  // the calling Client Component as a Server Action's return value.
  const plainUpdated = updated.map((service) => ({
    ...service,
    price: service.price ? Number(service.price) : null,
  }));

  return successResponse("Services updated.", plainUpdated);
}
