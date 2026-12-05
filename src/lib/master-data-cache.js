/**
 * -------------------------------------
 * File: master-data-cache.js
 *
 * Purpose: one cache tag for the picker master data (states/cities/
 * localities, the profession + service catalog). It rarely changes but is
 * loaded on many staff/professional pages, and the DB is remote — so it's
 * cached, and every catalog/location write calls revalidateMasterData().
 *
 * Server-only.
 * -------------------------------------
 */

import { updateTag } from "next/cache";

export const MASTER_DATA_TAG = "master-data";

// Safety net: refresh at least hourly even if a write forgot to revalidate.
export const MASTER_DATA_REVALIDATE_SECONDS = 3600;

/** Server Actions only — expire picker data so the next request is fresh. */
export function revalidateMasterData() {
  updateTag(MASTER_DATA_TAG);
}
