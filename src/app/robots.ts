import { isIndexingEnabled } from "@/lib/indexing.mjs";
import { SITE_URL } from "@/lib/site-url";
import { ROUTES } from "@/lib/routes";
import { AREA_META, AREAS } from "@/lib/taxonomy";

// Public directory pages are crawlable; dashboards, logins and APIs are not.
export default function robots() {
  // Not launched yet (or a temporary URL): tell every crawler to stay out.
  if (!isIndexingEnabled()) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [`${ROUTES.dashboardRoot}/`, ROUTES.auth.login, ROUTES.auth.verifyEmail, "/api/"],
    },
    sitemap: ["main", ...AREAS.map((area) => AREA_META[area].slug)].map((id) => `${SITE_URL}/sitemap/${id}.xml`),
    host: SITE_URL,
  };
}
