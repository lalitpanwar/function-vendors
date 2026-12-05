/**
 * ----------------------------------
 * File: delete-profession.service.js
 *
 * Purpose: permanently remove a Profession from the catalog
 *
 * RESPONSIBILITIES:
 * - Validate Profession exists
 * - Block deletion if it still has services or any Professional uses it
 * - Delete Profession
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import prisma from "@/lib/prisma";
import {
  countProfessionalsByProfessionId,
  countProfessionServicesByProfessionId,
  deleteProfession,
} from "@/repositories/master/profession.repository";

export async function removeProfession(professionId) {
  const profession = await prisma.profession.findUnique({ where: { id: professionId } });
  if (!profession) {
    return errorResponse("Profession not found.");
  }

  const serviceCount = await countProfessionServicesByProfessionId(professionId);
  if (serviceCount > 0) {
    return errorResponse(`Cannot delete: this profession still has ${serviceCount} service(s). Remove them first.`);
  }

  const professionalCount = await countProfessionalsByProfessionId(professionId);
  if (professionalCount > 0) {
    return errorResponse(`Cannot delete: ${professionalCount} professional(s) have this profession.`);
  }

  await deleteProfession(professionId);

  return successResponse("Profession deleted.");
}
