/**
 * -------------------------------------
 * File: client.js
 *
 * Purpose: the one place the app talks to Sanity. Reads go through the
 * public CDN, are cached by Next with the "blog" tag, and are refreshed on
 * demand by the webhook (app/api/revalidate/blog) or hourly at the latest.
 *
 * Server-only. Returns null when the blog isn't configured, and null on a
 * failed request, so a Sanity outage never takes a page down.
 * -------------------------------------
 */

import { createClient } from "@sanity/client";

import {
  BLOG_ENABLED,
  BLOG_REVALIDATE_SECONDS,
  BLOG_TAG,
  SANITY_API_VERSION,
  SANITY_DATASET,
  SANITY_PROJECT_ID,
} from "@/lib/sanity/config";

const client = BLOG_ENABLED
  ? createClient({
      projectId: SANITY_PROJECT_ID,
      dataset: SANITY_DATASET,
      apiVersion: SANITY_API_VERSION,
      useCdn: true,
      perspective: "published",
    })
  : null;

export async function sanityFetch(query, params = {}) {
  if (!client) return null;
  try {
    return await client.fetch(query, params, { next: { revalidate: BLOG_REVALIDATE_SECONDS, tags: [BLOG_TAG] } });
  } catch (error) {
    console.error("[sanity] fetch failed:", error?.message ?? error);
    return null;
  }
}
