import { isIndexingEnabled } from "@/lib/indexing.mjs";
import { SITE_URL } from "@/lib/site-url";
import { ROUTES } from "@/lib/routes";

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
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
