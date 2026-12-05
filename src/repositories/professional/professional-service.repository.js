/**
 * -------------------------------
 * File: professional-service.repository.js
 *
 * Purpose: Database operations for ProfessionalService (which catalog
 * services a professional offers, with their own price).
 *
 * RESPONSIBILITIES:
 * - Find Services assigned to a Professional
 * - Replace assigned Services (delete all, re-create from the given list)
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findProfessionalServices(professionalId) {
  return prisma.professionalService.findMany({
    where: { professionalId },
    include: { service: true },
  });
}

//Replace all assigned services with the given list in one go
export async function setProfessionalServices(professionalId, services, client = prisma) {
  await client.professionalService.deleteMany({ where: { professionalId } });

  if (services.length === 0) return [];

  await client.professionalService.createMany({
    data: services.map((service) => ({
      professionalId,
      serviceId: service.serviceId,
      price: service.price ?? null,
    })),
  });

  return client.professionalService.findMany({
    where: { professionalId },
    include: { service: true },
  });
}
