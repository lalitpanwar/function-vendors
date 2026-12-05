import { toJsonLd } from "@/lib/json-ld";
import { ROUTES } from "@/lib/routes";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_NAME_HI } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

/**
 * Home-page structured data: who runs the site (Organization) and the site
 * itself (WebSite). Helps Google show the brand name and logo correctly.
 */
export function SiteJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: SITE_NAME_HI,
        url: SITE_URL,
        logo: `${SITE_URL}/icon.svg`,
        description: DEFAULT_DESCRIPTION,
        areaServed: { "@type": "Country", name: "India" },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: SITE_NAME_HI,
        url: SITE_URL,
        inLanguage: "en-IN",
        publisher: { "@id": `${SITE_URL}/#organization` },
        // Points at the professionals directory so search engines know where
        // listings live.
        mainEntity: { "@type": "WebPage", url: `${SITE_URL}${ROUTES.marketplace.professionals}` },
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />;
}
