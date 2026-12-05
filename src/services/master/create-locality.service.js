/**
 * ----------------------------------
 * File: create-locality.service.js
 *
 * Purpose: manually add a new locality under an existing city
 *
 * RESPONSIBILITIES:
 * - Validate City Exists
 * - Generate a unique slug within that city
 * - Create Locality
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { slugify } from "@/lib/slugify";
import {
  createLocality,
  findLocalityByCityIdAndSlug,
} from "@/repositories/master/location.repository";
import prisma from "@/lib/prisma";

export async function addLocality(cityId, data) {
  const city = await prisma.city.findUnique({ where: { id: cityId } });
  if (!city) {
    return errorResponse("City not found.");
  }

  const baseSlug = slugify(data.name);
  let slug = baseSlug;
  let suffix = 2;
  while (await findLocalityByCityIdAndSlug(cityId, slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const locality = await createLocality({
    cityId,
    name: data.name.trim(),
    slug,
    pincode: data.pincode || null,
  });

  return successResponse("Locality added.", locality);
}
