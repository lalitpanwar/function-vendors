/**
 * ----------------------------------
 * File: search-professionals.service.js
 *
 * Purpose: marketplace search/browse — ACTIVE professionals only, filtered
 * by profession and/or city, 10 per page
 *
 * RESPONSIBILITIES:
 * - Search Professionals (paginated)
 * - Cached per (profession, city, page) for a short window — see
 *   src/lib/marketplace-cache.js
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { unstable_cache } from "next/cache";
import { MARKETPLACE_REVALIDATE_SECONDS, MARKETPLACE_TAG } from "@/lib/marketplace-cache";
import { countActiveProfessionals, findActiveProfessionals } from "@/repositories/marketplace/professional.repository";

const PAGE_SIZE = 10;

async function runSearch(professionId, cityId, currentPage) {
  const [professionals, totalCount] = await Promise.all([
    findActiveProfessionals({
      professionId,
      cityId,
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    countActiveProfessionals({ professionId, cityId }),
  ]);

  return {
    professionals,
    currentPage,
    totalPages: Math.max(Math.ceil(totalCount / PAGE_SIZE), 1),
    totalCount,
  };
}

// Arguments are part of the cache key, so each filter/page combo is cached
// separately. Cached values are JSON — Decimal prices come back as strings,
// which the card's getStartingPrice() already handles via Number().
const cachedSearch = unstable_cache(runSearch, ["marketplace-search"], {
  revalidate: MARKETPLACE_REVALIDATE_SECONDS,
  tags: [MARKETPLACE_TAG],
});

export async function searchProfessionals({ professionId, cityId, page } = {}) {
  const currentPage = Math.max(Number(page) || 1, 1);
  return cachedSearch(professionId || null, cityId || null, currentPage);
}
