/**
 * -------------------------------
 * File: professional-profession.repository.js
 *
 * Purpose: Database operations for ProfessionalProfession (which trades a
 * professional practices).
 *
 * RESPONSIBILITIES:
 * - Find Professions assigned to a Professional
 * - Replace assigned Professions (delete all, re-create from the given list)
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findProfessionalProfessions(professionalId) {
  return prisma.professionalProfession.findMany({
    where: { professionalId },
    include: { profession: true },
  });
}

//Replace all assigned professions with the given list in one go
export async function setProfessionalProfessions(professionalId, professions, client = prisma) {
  await client.professionalProfession.deleteMany({ where: { professionalId } });

  if (professions.length === 0) return [];

  await client.professionalProfession.createMany({
    data: professions.map((profession) => ({
      professionalId,
      professionId: profession.professionId,
      experience: profession.experience ?? null,
      isPrimary: profession.isPrimary ?? false,
    })),
  });

  return client.professionalProfession.findMany({
    where: { professionalId },
    include: { profession: true },
  });
}
