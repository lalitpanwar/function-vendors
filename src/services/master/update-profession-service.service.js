/**
 * ----------------------------------
 * File: update-profession-service.service.js
 *
 * Purpose: edit an existing catalog Service under a Profession
 *
 * RESPONSIBILITIES:
 * - Validate Service exists
 * - Regenerate slug if the name changed (scoped to its Profession)
 * - Enforce single "primary" service per Profession
 * - Update Service, best-effort cleanup of replaced photo
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { slugify } from "@/lib/slugify";
import prisma from "@/lib/prisma";
import { deleteImage } from "@/lib/cloudinary";
import {
  findProfessionServiceById,
  findProfessionServiceByProfessionIdAndSlugExcludingId,
  unsetPrimaryProfessionServices,
  updateProfessionService,
} from "@/repositories/master/profession.repository";

export async function editProfessionService(serviceId, data) {
  const service = await findProfessionServiceById(serviceId);
  if (!service) {
    return errorResponse("Service not found.");
  }

  const name = data.name.trim();
  let slug = service.slug;

  if (name !== service.name) {
    const baseSlug = slugify(name);
    slug = baseSlug;
    let suffix = 2;
    while (await findProfessionServiceByProfessionIdAndSlugExcludingId(service.professionId, slug, serviceId)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
  }

  const nextImagePublicId = data.imagePublicId || null;
  const oldImagePublicId = service.imagePublicId;

  const updated = await prisma.$transaction(async (tx) => {
    if (data.isPrimary) {
      await unsetPrimaryProfessionServices(service.professionId, tx);
    }

    return updateProfessionService(
      serviceId,
      {
        name,
        slug,
        description: data.description || null,
        price: data.price || null,
        isPrimary: data.isPrimary || false,
        image: data.image || null,
        imagePublicId: nextImagePublicId,
      },
      tx
    );
  });

  if (oldImagePublicId && oldImagePublicId !== nextImagePublicId) {
    deleteImage(oldImagePublicId).catch(() => {});
  }

  return successResponse("Service updated.", { ...updated, price: updated.price ? Number(updated.price) : null });
}
