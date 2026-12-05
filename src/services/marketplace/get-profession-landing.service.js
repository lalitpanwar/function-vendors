/**
 * ----------------------------------
 * File: get-profession-landing.service.js
 *
 * Purpose: the profession pillar page (/[professionSlug]) — which cities have
 * at least one ACTIVE professional for this profession, most-served first.
 *
 * RESPONSIBILITIES:
 * - Resolve Profession by slug
 * - Derive distinct cities (with professional counts) from ACTIVE professionals
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { findProfessionBySlug } from "@/repositories/master/profession.repository";
import { findActiveProfessionals } from "@/repositories/marketplace/professional.repository";

export async function getProfessionLanding(professionSlug) {
  const profession = await findProfessionBySlug(professionSlug);
  if (!profession || !profession.isActive) {
    return null;
  }

  const professionals = await findActiveProfessionals({ professionId: profession.id });

  const cityById = new Map();
  for (const professional of professionals) {
    const seenCityIds = new Set();
    for (const area of professional.serviceAreas) {
      if (seenCityIds.has(area.cityId)) continue;
      seenCityIds.add(area.cityId);
      const entry = cityById.get(area.cityId) ?? { city: area.city, count: 0 };
      entry.count += 1;
      cityById.set(area.cityId, entry);
    }
  }

  const cities = [...cityById.values()].sort((a, b) => b.count - a.count || a.city.name.localeCompare(b.city.name));

  return { profession, cities };
}
