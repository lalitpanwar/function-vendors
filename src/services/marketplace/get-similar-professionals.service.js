/**
 * ----------------------------------
 * File: get-similar-professionals.service.js
 *
 * Purpose: "Similar professionals" strip on a public profile
 *
 * RESPONSIBILITIES:
 * - Only the same primary profession in the same (first-listed) city — no
 *   top-up from other cities; an empty list hides the section
 * - Never includes the professional being viewed
 * - Cached briefly per professional (tag: marketplace)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { unstable_cache } from "next/cache";
import { MARKETPLACE_REVALIDATE_SECONDS, MARKETPLACE_TAG } from "@/lib/marketplace-cache";
import { findSimilarActiveProfessionals } from "@/repositories/marketplace/professional.repository";

const SIMILAR_COUNT = 6;

async function loadSimilarProfessionals(professionalId, professionId, cityId) {
  if (!professionId || !cityId) return [];
  return findSimilarActiveProfessionals({ professionId, cityId, excludeIds: [professionalId], take: SIMILAR_COUNT });
}

const cachedSimilar = unstable_cache(loadSimilarProfessionals, ["marketplace-similar-same-city"], {
  revalidate: MARKETPLACE_REVALIDATE_SECONDS,
  tags: [MARKETPLACE_TAG],
});

/** @param {object} professional - the public profile record (with professions + serviceAreas) */
export async function getSimilarProfessionals(professional) {
  const primary = professional.professions.find((p) => p.isPrimary) ?? professional.professions[0];
  const cityId = professional.serviceAreas[0]?.cityId ?? null;
  return cachedSimilar(professional.id, primary?.professionId ?? null, cityId);
}
