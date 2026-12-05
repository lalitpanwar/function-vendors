/**
 * ----------------------------------
 * File: get-city-landing.service.js
 *
 * Purpose: the reverse hub page (/cities/[citySlug]) — which professions
 * have at least one ACTIVE professional in this city, most-served first.
 *
 * RESPONSIBILITIES:
 * - Resolve City by slug
 * - Derive distinct professions (with professional counts) from ACTIVE
 *   professionals serving that city
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { findCityBySlug } from "@/repositories/master/location.repository";
import { findActiveProfessionals } from "@/repositories/marketplace/professional.repository";

export async function getCityLanding(citySlug) {
  const city = await findCityBySlug(citySlug);
  if (!city) {
    return null;
  }

  const professionals = await findActiveProfessionals({ cityId: city.id });

  const professionById = new Map();
  for (const professional of professionals) {
    const seenProfessionIds = new Set();
    for (const link of professional.professions) {
      if (seenProfessionIds.has(link.professionId)) continue;
      seenProfessionIds.add(link.professionId);
      const entry = professionById.get(link.professionId) ?? { profession: link.profession, count: 0 };
      entry.count += 1;
      professionById.set(link.professionId, entry);
    }
  }

  const professions = [...professionById.values()].sort(
    (a, b) => b.count - a.count || a.profession.name.localeCompare(b.profession.name)
  );

  return { city, professions };
}
