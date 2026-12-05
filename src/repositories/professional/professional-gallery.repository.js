/**
 * -------------------------------
 * File: professional-gallery.repository.js
 *
 * Purpose: Database operations for ProfessionalGallery (photos of work).
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

const GALLERY_SELECT = {
  id: true,
  fileUrl: true,
  title: true,
  width: true,
  height: true,
  bytes: true,
  isActive: true,
  sortOrder: true,
  createdAt: true,
};

//All photos of a professional (staff/owner view — includes hidden ones)
export async function findGalleryForProfessional(professionalId) {
  return prisma.professionalGallery.findMany({
    where: { professionalId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: GALLERY_SELECT,
  });
}

export async function countGalleryForProfessional(professionalId) {
  return prisma.professionalGallery.count({ where: { professionalId } });
}

//Total stored bytes + how many rows have no recorded size (older uploads)
export async function sumGalleryBytes(professionalId) {
  const [sum, unknown] = await Promise.all([
    prisma.professionalGallery.aggregate({ where: { professionalId }, _sum: { bytes: true } }),
    prisma.professionalGallery.count({ where: { professionalId, bytes: null } }),
  ]);
  return { known: sum._sum.bytes ?? 0, unknownCount: unknown };
}

export async function findGalleryItem(id) {
  return prisma.professionalGallery.findUnique({ where: { id } });
}

export async function createGalleryItem(data) {
  return prisma.professionalGallery.create({ data, select: GALLERY_SELECT });
}

export async function updateGalleryItem(id, data) {
  return prisma.professionalGallery.update({ where: { id }, data, select: GALLERY_SELECT });
}

export async function deleteGalleryItem(id) {
  return prisma.professionalGallery.delete({ where: { id } });
}

//Highest sortOrder in use — new photos go to the end
export async function findMaxGallerySortOrder(professionalId) {
  const result = await prisma.professionalGallery.aggregate({
    where: { professionalId },
    _max: { sortOrder: true },
  });
  return result._max.sortOrder ?? -1;
}
