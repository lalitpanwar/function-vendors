/**
 * ----------------------------------
 * File: get-recommendations.service.js
 *
 * Purpose: "Recommended for you" and "Recently viewed" for a visitor, from
 * their recent searches/views (lib/visitor-prefs.js) — no login, no GPS.
 *
 * How recommendations are picked (best first, until there are enough):
 *   1. their latest city  + the trades they looked at
 *   2. their latest city  + any trade
 *   3. any city they used + the trades they looked at
 *   4. the trades they looked at, anywhere
 * Within each step: highest rating, then most reviews, then newest.
 * Profiles they already opened are left out (they're in "Recently viewed").
 *
 * NOTE:
 * No Prisma queries here. Cached briefly per combination of inputs — the
 * same city/trade mix gives the same list for everyone.
 * ----------------------------------
 */

import { unstable_cache } from "next/cache";
import { MARKETPLACE_REVALIDATE_SECONDS, MARKETPLACE_TAG } from "@/lib/marketplace-cache";
import {
  findActiveProfessionalsByCodes,
  findCityNameById,
  findProfessionNameById,
  findRecommendedProfessionals,
} from "@/repositories/marketplace/professional.repository";

const CACHE = { tags: [MARKETPLACE_TAG], revalidate: MARKETPLACE_REVALIDATE_SECONDS };

const loadRecommendations = unstable_cache(
  async (cityIds, professionIds, excludeCodes, limit) => {
    const [latestCity] = cityIds;
    const steps = [
      latestCity && professionIds.length > 0 && { cityIds: [latestCity], professionIds },
      latestCity && { cityIds: [latestCity], professionIds: [] },
      cityIds.length > 1 && professionIds.length > 0 && { cityIds, professionIds },
      professionIds.length > 0 && { cityIds: [], professionIds },
    ].filter(Boolean);

    const picked = [];
    const seen = new Set(excludeCodes);
    for (const step of steps) {
      if (picked.length >= limit) break;
      const rows = await findRecommendedProfessionals({ ...step, excludeCodes: [...seen], take: limit - picked.length });
      for (const row of rows) {
        seen.add(row.professionalCode);
        picked.push(row);
      }
    }

    const [city, profession] = await Promise.all([
      latestCity ? findCityNameById(latestCity) : null,
      professionIds[0] ? findProfessionNameById(professionIds[0]) : null,
    ]);
    return { professionals: picked, cityName: city?.name ?? null, professionName: profession?.name ?? null };
  },
  ["visitor-recommendations"],
  CACHE
);

/** @param prefs from getVisitorPrefs() */
export async function getRecommendations(prefs, { limit = 6 } = {}) {
  if (prefs.cities.length === 0 && prefs.professions.length === 0) {
    return { professionals: [], cityName: null, professionName: null };
  }
  return loadRecommendations(prefs.cities, prefs.professions, prefs.viewed, limit);
}

const loadByCodes = unstable_cache(async (codes) => findActiveProfessionalsByCodes(codes), ["visitor-recently-viewed"], CACHE);

/** Recently opened profiles, most recent first (only ones still live). */
export async function getRecentlyViewed(prefs, { exclude, limit = 6 } = {}) {
  const codes = prefs.viewed.filter((code) => code !== exclude).slice(0, limit);
  if (codes.length === 0) return [];
  const rows = await loadByCodes(codes);
  const byCode = new Map(rows.map((row) => [row.professionalCode, row]));
  return codes.map((code) => byCode.get(code)).filter(Boolean);
}
