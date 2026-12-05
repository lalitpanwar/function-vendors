/**
 * ----------------------------------
 * File: get-city-profession-listing.service.js
 *
 * Purpose: the money page (/[professionSlug]/[citySlug]) — ACTIVE
 * professionals for this profession in this city, plus which localities
 * within the city actually have someone serving there (for the locality
 * chip row — not every locality of the city, only ones with a real match).
 *
 * RESPONSIBILITIES:
 * - Resolve Profession + City by slug
 * - Search ACTIVE professionals for that profession + city
 * - Derive distinct localities (with professional counts) from the results
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { findProfessionBySlug } from "@/repositories/master/profession.repository";
import { findCityBySlug } from "@/repositories/master/location.repository";
import { findActiveProfessionals } from "@/repositories/marketplace/professional.repository";

export async function getCityProfessionListing(professionSlug, citySlug) {
  const [profession, city] = await Promise.all([
    findProfessionBySlug(professionSlug),
    findCityBySlug(citySlug),
  ]);

  if (!profession || !profession.isActive || !city) {
    return null;
  }

  const professionals = await findActiveProfessionals({ professionId: profession.id, cityId: city.id });

  const localityById = new Map();
  for (const professional of professionals) {
    const seenLocalityIds = new Set();
    for (const area of professional.serviceAreas) {
      if (area.cityId !== city.id || !area.locality || seenLocalityIds.has(area.localityId)) continue;
      seenLocalityIds.add(area.localityId);
      const entry = localityById.get(area.localityId) ?? { locality: area.locality, count: 0 };
      entry.count += 1;
      localityById.set(area.localityId, entry);
    }
  }

  const localities = [...localityById.values()].sort(
    (a, b) => b.count - a.count || a.locality.name.localeCompare(b.locality.name)
  );

  return { profession, city, professionals, localities };
}
