/**
 * ----------------------------------
 * File: get-search-options.service.js
 *
 * Purpose: the service + city dropdowns of the marketplace search bar
 *
 * RESPONSIBILITIES:
 * - Professions as { id, name, slug } only (no services/prices — the
 *   dropdown doesn't need them, and they'd bloat every page)
 * - Only cities that ACTIVE professionals serve, so picking a city never
 *   leads to an empty result page
 * - Cached for a few minutes (tag: marketplace)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { unstable_cache } from "next/cache";
import { MARKETPLACE_TAG } from "@/lib/marketplace-cache";
import { findCitiesWithActiveProfessionals } from "@/repositories/master/location.repository";
import { findProfessions } from "@/repositories/master/profession.repository";

const OPTIONS_REVALIDATE_SECONDS = 300;

async function loadSearchOptions() {
  const [professions, cities] = await Promise.all([findProfessions(), findCitiesWithActiveProfessionals()]);
  return {
    professions: professions.map(({ id, name, slug }) => ({ id, name, slug })),
    cities: cities.map(({ id, name, slug }) => ({ id, name, slug })),
  };
}

export const getSearchOptions = unstable_cache(loadSearchOptions, ["marketplace-search-options"], {
  revalidate: OPTIONS_REVALIDATE_SECONDS,
  tags: [MARKETPLACE_TAG],
});
