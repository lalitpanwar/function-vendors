/**
 * -------------------------------
 * File: professional-service-area.repository.js
 *
 * Purpose: Database operations for ProfessionalServiceArea (which
 * localities/cities a professional serves).
 *
 * RESPONSIBILITIES:
 * - Find Service Areas assigned to a Professional
 * - Replace assigned Service Areas (delete all, re-create from the given list)
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findProfessionalServiceAreas(professionalId) {
  return prisma.professionalServiceArea.findMany({
    where: { professionalId },
    include: { state: true, city: true, locality: true },
  });
}

//Replace all assigned service areas with the given list in one go
export async function setProfessionalServiceAreas(professionalId, areas, client = prisma) {
  await client.professionalServiceArea.deleteMany({ where: { professionalId } });

  if (areas.length === 0) return [];

  await client.professionalServiceArea.createMany({
    data: areas.map((area) => ({
      professionalId,
      stateId: area.stateId,
      cityId: area.cityId,
      localityId: area.localityId ?? null,
      coversEntireCity: area.coversEntireCity ?? false,
    })),
  });

  return client.professionalServiceArea.findMany({
    where: { professionalId },
    include: { state: true, city: true, locality: true },
  });
}
