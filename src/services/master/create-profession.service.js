/**
 * ----------------------------------
 * File: create-profession.service.js
 *
 * Purpose: manually add a new profession (trade), e.g. "Electrician"
 *
 * RESPONSIBILITIES:
 * - Validate name isn't already taken
 * - Generate a unique slug
 * - Create Profession
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { slugify } from "@/lib/slugify";
import {
  createProfession,
  findProfessionByName,
  findProfessionBySlug,
} from "@/repositories/master/profession.repository";

// A profession's slug becomes the first path segment of its public marketplace
// URL (/[professionSlug]/...) — it must never collide with a static top-level
// marketplace route, or that route becomes unreachable.
const RESERVED_MARKETPLACE_SLUGS = new Set([
  "professionals",
  "cities",
  "login",
  "dashboard",
  "user",
  "about",
  "contact",
  "sitemap",
  "robots",
]);

export async function addProfession(data) {
  const existing = await findProfessionByName(data.name.trim());
  if (existing) {
    return errorResponse("This profession already exists.", {
      name: ["A profession with this name already exists."],
    });
  }

  const baseSlug = slugify(data.name);
  let slug = baseSlug;
  let suffix = 2;
  while (RESERVED_MARKETPLACE_SLUGS.has(slug) || (await findProfessionBySlug(slug))) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const profession = await createProfession({ name: data.name.trim(), slug });
  return successResponse("Profession added.", profession);
}
