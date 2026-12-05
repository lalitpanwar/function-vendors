/**
 * -------------------------------
 * File: professional-activity.repository.js
 *
 * Purpose: Database operations for ProfessionalActivity (the audit trail of
 * changes made to a professional's profile).
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function createProfessionalActivity(data) {
  return prisma.professionalActivity.create({ data });
}

const ACTIVITY_SELECT = {
  id: true,
  action: true,
  summary: true,
  details: true,
  actorUserId: true,
  actorName: true,
  actorType: true,
  createdAt: true,
};

export async function findActivityForProfessional(professionalId, take) {
  return prisma.professionalActivity.findMany({
    where: { professionalId },
    orderBy: { createdAt: "desc" },
    take,
    select: ACTIVITY_SELECT,
  });
}

export async function findRecentActivity({ take, since }) {
  return prisma.professionalActivity.findMany({
    where: since ? { createdAt: { gte: since } } : undefined,
    orderBy: { createdAt: "desc" },
    take,
    select: {
      ...ACTIVITY_SELECT,
      professional: {
        select: { id: true, professionalCode: true, user: { select: { name: true } } },
      },
    },
  });
}

// Name lookups for readable summaries ("Electrician, Plumber").
export async function findProfessionNames(ids) {
  return prisma.profession.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
}

export async function findServiceNames(ids) {
  return prisma.professionService.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
}

export async function findCityNames(ids) {
  return prisma.city.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
}

export async function findLocalityNames(ids) {
  return prisma.locality.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
}
