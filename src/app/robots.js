import { isIndexingEnabled } from "@/lib/indexing.mjs";
import { SITE_URL } from "@/lib/site-url";
import { ROUTES } from "@/lib/routes";

// Public marketplace pages are crawlable; dashboards, logins, the customer's
// own contacts and APIs are not. Filtered search URLs (/professionals?city=…)
// stay crawlable on purpose: they carry a noindex tag, which Google can only
// see if it's allowed to fetch the page.
export default function robots() {
  // Not launched yet (or a temporary URL): tell every crawler to stay out.
  if (!isIndexingEnabled()) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        `${ROUTES.dashboardRoot}/`,
        `${ROUTES.auth.login}`,
        ROUTES.marketplace.myContacts,
        ROUTES.auth.verifyEmail,
        "/user",
        "/api/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
