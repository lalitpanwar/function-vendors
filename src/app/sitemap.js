import { isIndexingEnabled } from "@/lib/indexing.mjs";
import { SITE_URL } from "@/lib/site-url";

// Regenerate at most hourly. The real sitemap (split by area, one entry per
// vendor and per category x area page) is built in the SEO step.
export const revalidate = 3600;

export default async function sitemap() {
  // Nothing is offered to search engines until the site is launched.
  if (!isIndexingEnabled()) return [];

  return [{ url: SITE_URL, changeFrequency: "daily", priority: 1 }];
}
