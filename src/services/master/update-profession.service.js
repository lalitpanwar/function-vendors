/**
 * ----------------------------------
 * File: update-profession.service.js
 *
 * Purpose: edit an existing Profession's name
 *
 * RESPONSIBILITIES:
 * - Validate Profession exists
 * - Validate new name isn't already taken by another Profession
 * - Regenerate slug if the name changed
 * - Update Profession
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { slugify } from "@/lib/slugify";
import {
  findProfessionById,
  findProfessionByNameExcludingId,
  findProfessionBySlugExcludingId,
  updateProfession,
} from "@/repositories/master/profession.repository";

// Kept in sync with create-profession.service.js — a profession's slug is the
// first path segment of its public marketplace URL and must never collide
// with a static top-level marketplace route.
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

export async function editProfession(professionId, data) {
  const profession = await findProfessionById(professionId);
  if (!profession) {
    return errorResponse("Profession not found.");
  }

  const name = data.name.trim();

  if (name === profession.name) {
    return successResponse("Profession updated.", profession);
  }

  const existing = await findProfessionByNameExcludingId(name, professionId);
  if (existing) {
    return errorResponse("This profession already exists.", {
      name: ["A profession with this name already exists."],
    });
  }

  const baseSlug = slugify(name);
  let slug = baseSlug;
  let suffix = 2;
  while (RESERVED_MARKETPLACE_SLUGS.has(slug) || (await findProfessionBySlugExcludingId(slug, professionId))) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const updated = await updateProfession(professionId, { name, slug });
  return successResponse("Profession updated.", updated);
}
