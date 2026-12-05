/**
 * -------------------------------
 * File: profession.repository.js
 *
 * Purpose: Database operations for Profession/ProfessionService.
 *
 * RESPONSIBILITIES:
 * - Find Professions (with their services)
 * - Find Services by Profession
 * - Find Profession by slug (for uniqueness checks)
 * - Find Service by Profession + slug (for uniqueness checks)
 * - Create Profession / Create Service
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findProfessions() {
  return prisma.profession.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: {
      professionServices: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
  });
}

export async function findProfessionServicesByProfessionId(professionId) {
  return prisma.professionService.findMany({
    where: { professionId, isActive: true },
    orderBy: { name: "asc" },
  });
}

export async function findProfessionBySlug(slug) {
  return prisma.profession.findUnique({ where: { slug } });
}

export async function findProfessionByName(name) {
  return prisma.profession.findUnique({ where: { name } });
}

export async function findProfessionServiceByProfessionIdAndSlug(professionId, slug) {
  return prisma.professionService.findUnique({
    where: { professionId_slug: { professionId, slug } },
  });
}

export async function createProfession(data, client = prisma) {
  return client.profession.create({ data });
}

export async function createProfessionService(data, client = prisma) {
  return client.professionService.create({ data });
}

export async function findProfessionServiceById(id) {
  return prisma.professionService.findUnique({ where: { id } });
}

export async function findProfessionById(id) {
  return prisma.profession.findUnique({ where: { id } });
}

export async function findProfessionByNameExcludingId(name, excludeId) {
  return prisma.profession.findFirst({ where: { name, NOT: { id: excludeId } } });
}

export async function findProfessionBySlugExcludingId(slug, excludeId) {
  return prisma.profession.findFirst({ where: { slug, NOT: { id: excludeId } } });
}

export async function findProfessionServiceByProfessionIdAndSlugExcludingId(professionId, slug, excludeId) {
  return prisma.professionService.findFirst({
    where: { professionId, slug, NOT: { id: excludeId } },
  });
}

export async function updateProfession(id, data) {
  return prisma.profession.update({ where: { id }, data });
}

export async function updateProfessionService(id, data, client = prisma) {
  return client.professionService.update({ where: { id }, data });
}

export async function countProfessionServicesByProfessionId(professionId) {
  return prisma.professionService.count({ where: { professionId } });
}

export async function countProfessionalsByProfessionId(professionId) {
  return prisma.professionalProfession.count({ where: { professionId } });
}

export async function countProfessionalsByServiceId(serviceId) {
  return prisma.professionalService.count({ where: { serviceId } });
}

export async function unsetPrimaryProfessionServices(professionId, client = prisma) {
  return client.professionService.updateMany({
    where: { professionId, isPrimary: true },
    data: { isPrimary: false },
  });
}

export async function deleteProfession(id) {
  return prisma.profession.delete({ where: { id } });
}

export async function deleteProfessionService(id) {
  return prisma.professionService.delete({ where: { id } });
}
