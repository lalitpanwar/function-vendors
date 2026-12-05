/**
 * ----------------------------------
 * File: update-professional-address.service.js
 *
 * Purpose: create or replace a professional's address (1:1 record)
 *
 * RESPONSIBILITIES:
 * - Validate Professional Exists
 * - Upsert Address
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findProfessionalById } from "@/repositories/professional/professional.repository";
import { upsertProfessionalAddress } from "@/repositories/professional/professional-address.repository";

export async function updateProfessionalAddress(professionalId, data) {
  const professional = await findProfessionalById(professionalId);
  if (!professional) {
    return errorResponse("Professional not found.");
  }

  const address = await upsertProfessionalAddress(professionalId, {
    stateId: data.stateId,
    cityId: data.cityId,
    localityId: data.localityId || null,
    addressLine1: data.addressLine1,
    addressLine2: data.addressLine2 || null,
    landmark: data.landmark || null,
    pincode: data.pincode,
  });

  return successResponse("Address saved.", address);
}
