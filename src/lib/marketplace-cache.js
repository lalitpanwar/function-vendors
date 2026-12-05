/**
 * -------------------------------------
 * File: marketplace-cache.js
 *
 * Purpose: one cache tag for public marketplace data (search results,
 * homepage sections, search dropdown options, reviews). Those reads are
 * cached for a short time so repeat searches don't hit the database;
 * anything that changes what the public site should show (a professional
 * verified or suspended, a review posted or hidden…) calls
 * revalidateMarketplace() so it shows up straight away.
 *
 * Server-only.
 * -------------------------------------
 */

import { updateTag } from "next/cache";

export const MARKETPLACE_TAG = "marketplace";

// Seconds cached marketplace reads stay fresh before a background refresh.
export const MARKETPLACE_REVALIDATE_SECONDS = 60;

/**
 * Expire marketplace data immediately (read-your-own-writes): the next
 * request fetches fresh data instead of being served the old copy once —
 * e.g. a customer sees their own review right after posting it.
 * Server Actions only (that's where every caller lives).
 */
export function revalidateMarketplace() {
  updateTag(MARKETPLACE_TAG);
}
