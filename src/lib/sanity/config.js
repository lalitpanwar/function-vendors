/**
 * Sanity (blog CMS) settings. All come from env; with no project id the blog
 * is simply switched off — no nav link, no routes, no sitemap entries.
 *
 * Client-safe: NEXT_PUBLIC_* values are inlined at build time.
 */

export const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";
export const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const SANITY_API_VERSION = "2025-01-01";

export const BLOG_ENABLED = Boolean(SANITY_PROJECT_ID);

// Cache tag for every blog read; the Sanity webhook expires it on publish.
export const BLOG_TAG = "blog";
// Safety net when the webhook isn't set up: blog data refreshes at least hourly.
export const BLOG_REVALIDATE_SECONDS = 3600;
