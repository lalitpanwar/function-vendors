/**
 * ----------------------------------
 * File: get-footer-data.service.js
 *
 * Purpose: "Popular Cities" / "Popular Professions" columns in the site
 * footer — cheap internal-linking surface for the SEO landing pages.
 *
 * RESPONSIBILITIES:
 * - A short list of cities that have ACTIVE professionals, and all professions
 * - Cached (tag: marketplace) — it renders on every marketplace page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { unstable_cache } from "next/cache";
import { MARKETPLACE_TAG } from "@/lib/marketplace-cache";
import { findCitiesWithActiveProfessionals } from "@/repositories/master/location.repository";
import { findProfessions } from "@/repositories/master/profession.repository";

const FOOTER_CITY_COUNT = 8;

async function loadFooterData() {
  const [cities, professions] = await Promise.all([
    findCitiesWithActiveProfessionals({ take: FOOTER_CITY_COUNT }),
    findProfessions(),
  ]);

  return {
    cities: cities.map(({ id, name, slug }) => ({ id, name, slug })),
    professions: professions.map(({ id, name, slug }) => ({ id, name, slug })),
  };
}

export const getFooterData = unstable_cache(loadFooterData, ["marketplace-footer"], {
  revalidate: 300,
  tags: [MARKETPLACE_TAG],
});
