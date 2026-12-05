/**
 * ----------------------------------
 * File: get-marketplace-sitemap-data.service.js
 *
 * Purpose: feed src/app/sitemap.js — every URL combination worth submitting
 * to search engines, derived from a single pass over ACTIVE professionals
 * (no per-combo queries).
 *
 * RESPONSIBILITIES:
 * - Derive distinct profession slugs, profession+city combos, and
 *   profession+city+locality combos (only those with >= 3 professionals) from
 *   ACTIVE professionals
 * - List active city slugs and ACTIVE professional codes
 *
 * NOTE:
 * No Prisma queries here. The locality-combo count here only counts direct
 * locality matches (it does not expand "covers entire city" professionals
 * across every locality of that city, unlike the live locality page) — that
 * makes this a conservative estimate, which is the safe direction to be
 * wrong in for a sitemap (worst case: a qualifying locality page is left out
 * of the sitemap, never that a thin one is submitted).
 * ----------------------------------
 */

import { findActiveProfessionals } from "@/repositories/marketplace/professional.repository";

const MIN_RESULTS_FOR_INDEXING = 3;

export async function getMarketplaceSitemapData() {
  const professionals = await findActiveProfessionals({});

  const professionSlugs = new Set();
  const cityCombos = new Map();
  const localityCombos = new Map();
  const citySlugs = new Set();
  const professionalProfiles = [];
  // Newest change across all live profiles — the listing pages change
  // whenever any profile on them does.
  let latestUpdate = null;

  for (const professional of professionals) {
    professionalProfiles.push({
      name: professional.user?.name,
      professionalCode: professional.professionalCode,
      updatedAt: professional.updatedAt,
    });
    if (professional.updatedAt && (!latestUpdate || professional.updatedAt > latestUpdate)) {
      latestUpdate = professional.updatedAt;
    }

    const professionSlugsForThis = [...new Set(professional.professions.map((p) => p.profession.slug))];
    professionSlugsForThis.forEach((slug) => professionSlugs.add(slug));

    const citySlugsForThis = [...new Set(professional.serviceAreas.map((area) => area.city.slug))];
    citySlugsForThis.forEach((slug) => citySlugs.add(slug));

    for (const professionSlug of professionSlugsForThis) {
      for (const citySlug of citySlugsForThis) {
        cityCombos.set(`${professionSlug}::${citySlug}`, { professionSlug, citySlug });
      }
    }

    const seenLocalityKeys = new Set();
    for (const area of professional.serviceAreas) {
      if (!area.locality) continue;
      const localityKey = `${area.city.slug}::${area.locality.slug}`;
      if (seenLocalityKeys.has(localityKey)) continue;
      seenLocalityKeys.add(localityKey);

      for (const professionSlug of professionSlugsForThis) {
        const key = `${professionSlug}::${localityKey}`;
        const entry = localityCombos.get(key) ?? {
          professionSlug,
          citySlug: area.city.slug,
          localitySlug: area.locality.slug,
          count: 0,
        };
        entry.count += 1;
        localityCombos.set(key, entry);
      }
    }
  }

  return {
    professionSlugs: [...professionSlugs],
    professionCityCombos: [...cityCombos.values()],
    professionCityLocalityCombos: [...localityCombos.values()].filter((c) => c.count >= MIN_RESULTS_FOR_INDEXING),
    citySlugs: [...citySlugs],
    professionalProfiles,
    latestUpdate,
  };
}
