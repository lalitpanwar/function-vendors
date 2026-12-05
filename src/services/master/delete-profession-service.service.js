/**
 * ----------------------------------
 * File: delete-profession-service.service.js
 *
 * Purpose: permanently remove a catalog Service from a Profession
 *
 * RESPONSIBILITIES:
 * - Validate Service exists
 * - Block deletion if any Professional offers it
 * - Delete Service
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import {
  countProfessionalsByServiceId,
  deleteProfessionService,
  findProfessionServiceById,
} from "@/repositories/master/profession.repository";

export async function removeProfessionService(serviceId) {
  const service = await findProfessionServiceById(serviceId);
  if (!service) {
    return errorResponse("Service not found.");
  }

  const professionalCount = await countProfessionalsByServiceId(serviceId);
  if (professionalCount > 0) {
    return errorResponse(`Cannot delete: ${professionalCount} professional(s) offer this service.`);
  }

  await deleteProfessionService(serviceId);

  return successResponse("Service deleted.");
}
