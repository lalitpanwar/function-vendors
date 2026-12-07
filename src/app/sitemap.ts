import type { MetadataRoute } from "next";

import { INFO_PAGES } from "@/lib/info-pages";
import { isIndexingEnabled } from "@/lib/indexing.mjs";
import { areaFromSlug, areaPath, categoryPath, listingPath, vendorPath } from "@/lib/public-urls";
import { SITE_URL } from "@/lib/site-url";
import { AREA_META, AREAS, CATEGORIES } from "@/lib/taxonomy";
import prisma from "@/lib/prisma";
import { listLivePairs } from "@/repositories/vendor/public.repository";

// One sitemap for the shared pages ("main") and one per area, so each stays small.
// URLs: /sitemap/main.xml, /sitemap/ghukna.xml ... (listed in robots.txt).
export const revalidate = 3600;

export async function generateSitemaps() {
  return [{ id: "main" }, ...AREAS.map((area) => ({ id: AREA_META[area].slug }))];
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  // Nothing is offered to search engines until the site is launched.
  if (!isIndexingEnabled()) return [];
  const id = await props.id;

  if (id === "main") {
    return [
      { url: SITE_URL, changeFrequency: "daily", priority: 1 },
      { url: `${SITE_URL}/vendor-join`, changeFrequency: "monthly", priority: 0.5 },
      ...INFO_PAGES.map((page) => ({ url: `${SITE_URL}${page.href}`, changeFrequency: "yearly" as const, priority: 0.3 })),
      ...CATEGORIES.filter((c) => c !== "OTHER").map((c) => ({ url: `${SITE_URL}${categoryPath(c)}`, changeFrequency: "daily" as const, priority: 0.7 })),
      ...AREAS.filter((a) => a !== "OTHER").map((a) => ({ url: `${SITE_URL}${areaPath(a)}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ];
  }

  const area = areaFromSlug(id);
  if (!area) return [];

  const [pairs, vendors] = await Promise.all([
    listLivePairs(),
    prisma.vendor.findMany({ where: { status: "APPROVED", area }, select: { slug: true, updatedAt: true } }),
  ]);

  return [
    ...pairs
      .filter((pair) => pair.area === area)
      .map((pair) => ({ url: `${SITE_URL}${listingPath(pair.area, pair.category)}`, lastModified: pair.updatedAt ?? undefined, changeFrequency: "daily" as const, priority: 0.9 })),
    ...vendors.map((vendor) => ({ url: `${SITE_URL}${vendorPath(vendor.slug)}`, lastModified: vendor.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
