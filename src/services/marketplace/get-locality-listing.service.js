/**
 * ----------------------------------
 * File: get-locality-listing.service.js
 *
 * Purpose: the locality page (/[professionSlug]/[citySlug]/[localitySlug]) —
 * ACTIVE professionals for this profession serving this specific locality
 * (or the whole city). Flags thin results so the page can go noindex instead
 * of 404ing chip links or diluting rankings with near-empty pages.
 *
 * RESPONSIBILITIES:
 * - Resolve Profession + City + Locality by slug
 * - Search ACTIVE professionals for that profession + city + locality
 * - Flag thin content (fewer than 3 results)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { findProfessionBySlug } from "@/repositories/master/profession.repository";
import { findCityBySlug, findLocalityByCityIdAndSlug } from "@/repositories/master/location.repository";
import { findActiveProfessionals } from "@/repositories/marketplace/professional.repository";

const MIN_RESULTS_FOR_INDEXING = 3;

export async function getLocalityListing(professionSlug, citySlug, localitySlug) {
  const [profession, city] = await Promise.all([
    findProfessionBySlug(professionSlug),
    findCityBySlug(citySlug),
  ]);

  if (!profession || !profession.isActive || !city) {
    return null;
  }

  const locality = await findLocalityByCityIdAndSlug(city.id, localitySlug);
  if (!locality || !locality.isActive) {
    return null;
  }

  const professionals = await findActiveProfessionals({
    professionId: profession.id,
    cityId: city.id,
    localityId: locality.id,
  });

  return { profession, city, locality, professionals, isThin: professionals.length < MIN_RESULTS_FOR_INDEXING };
}
