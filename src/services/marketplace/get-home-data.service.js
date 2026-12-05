/**
 * ----------------------------------
 * File: get-home-data.service.js
 *
 * Purpose: everything the marketplace homepage shows beyond the search bar
 *
 * RESPONSIBILITIES:
 * - Professions with their count of ACTIVE professionals ("What kind of
 *   service do you need?" grid)
 * - Cities that ACTIVE professionals serve, with a per-city count, most
 *   served first (cities section)
 * - A few recently verified professionals
 * - Cached for a short window (tag: marketplace)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { unstable_cache } from "next/cache";
import { MARKETPLACE_REVALIDATE_SECONDS, MARKETPLACE_TAG } from "@/lib/marketplace-cache";
import { findProfessions } from "@/repositories/master/profession.repository";
import {
  countActiveProfessionalsByProfession,
  findActiveServiceAreaCities,
} from "@/repositories/marketplace/professional.repository";
import { searchProfessionals } from "@/services/marketplace/search-professionals.service";

const HOME_CITY_COUNT = 8;
const HOME_FEATURED_COUNT = 6;

async function loadHomeData() {
  const [professions, professionCounts, areaCities, featured] = await Promise.all([
    findProfessions(),
    countActiveProfessionalsByProfession(),
    findActiveServiceAreaCities(),
    searchProfessionals({ page: 1 }),
  ]);

  const countByProfession = new Map(professionCounts.map((row) => [row.professionId, row._count._all]));

  const cityMap = new Map();
  for (const { professionalId, city } of areaCities) {
    const entry = cityMap.get(city.id) ?? { city, professionalIds: new Set() };
    entry.professionalIds.add(professionalId);
    cityMap.set(city.id, entry);
  }

  const cities = [...cityMap.values()]
    .map(({ city, professionalIds }) => ({ city, count: professionalIds.size }))
    .sort((a, b) => b.count - a.count || a.city.name.localeCompare(b.city.name))
    .slice(0, HOME_CITY_COUNT);

  return {
    professions: professions.map((profession) => ({
      id: profession.id,
      name: profession.name,
      slug: profession.slug,
      serviceCount: profession.professionServices?.length ?? 0,
      count: countByProfession.get(profession.id) ?? 0,
    })),
    cities,
    featuredProfessionals: featured.professionals.slice(0, HOME_FEATURED_COUNT),
    totalProfessionals: featured.totalCount,
  };
}

export const getHomeData = unstable_cache(loadHomeData, ["marketplace-home"], {
  revalidate: MARKETPLACE_REVALIDATE_SECONDS,
  tags: [MARKETPLACE_TAG],
});
