/**
 * ----------------------------------
 * File: create-profession-service.service.js
 *
 * Purpose: manually add a new catalog service under a profession, e.g.
 * "Fan Installation" under "Electrician"
 *
 * RESPONSIBILITIES:
 * - Validate Profession Exists
 * - Generate a unique slug within that profession
 * - Create Service
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { slugify } from "@/lib/slugify";
import prisma from "@/lib/prisma";
import {
  createProfessionService,
  findProfessionServiceByProfessionIdAndSlug,
  unsetPrimaryProfessionServices,
} from "@/repositories/master/profession.repository";

export async function addProfessionService(professionId, data) {
  const profession = await prisma.profession.findUnique({ where: { id: professionId } });
  if (!profession) {
    return errorResponse("Profession not found.");
  }

  const baseSlug = slugify(data.name);
  let slug = baseSlug;
  let suffix = 2;
  while (await findProfessionServiceByProfessionIdAndSlug(professionId, slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const service = await prisma.$transaction(async (tx) => {
    if (data.isPrimary) {
      await unsetPrimaryProfessionServices(professionId, tx);
    }

    return createProfessionService(
      {
        professionId,
        name: data.name.trim(),
        slug,
        description: data.description || null,
        price: data.price || null,
        isPrimary: data.isPrimary || false,
        image: data.image || null,
        imagePublicId: data.imagePublicId || null,
      },
      tx
    );
  });

  return successResponse("Service added.", { ...service, price: service.price ? Number(service.price) : null });
}
