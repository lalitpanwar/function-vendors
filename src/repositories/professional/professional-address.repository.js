/**
 * -------------------------------
 * File: professional-address.repository.js
 *
 * Purpose: Database operations for ProfessionalAddress (one per professional).
 *
 * RESPONSIBILITIES:
 * - Find Address by Professional Id
 * - Upsert Address (create or replace, since it's 1:1)
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findAddressByProfessionalId(professionalId) {
  return prisma.professionalAddress.findUnique({
    where: { professionalId },
  });
}

export async function upsertProfessionalAddress(professionalId, data, client = prisma) {
  return client.professionalAddress.upsert({
    where: { professionalId },
    update: data,
    create: { professionalId, ...data },
  });
}
