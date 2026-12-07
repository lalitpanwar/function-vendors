/** schema.org JSON-LD builders. Render with <JsonLd data={...} />, which escapes "<". */
import { vendorPath } from "@/lib/public-urls";
import { SITE_NAME } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

type Crumb = { name: string; path: string };

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}

/** The site itself, on the home page. */
export function siteSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL, areaServed: "Ghaziabad" },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL, inLanguage: "hi-IN", publisher: { "@id": `${SITE_URL}/#organization` } },
    ],
  };
}

/** The vendors shown on a listing page, in page order. */
export function itemListSchema(name: string, vendors: { name: string; slug: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: vendors.length,
    itemListElement: vendors.map((vendor, index) => ({ "@type": "ListItem", position: index + 1, name: vendor.name, url: `${SITE_URL}${vendorPath(vendor.slug)}` })),
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function localBusinessSchema(vendor: {
  name: string;
  path: string;
  description?: string | null;
  address?: string | null;
  areaName: string;
  priceRange?: string | null;
  images?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: vendor.name,
    url: `${SITE_URL}${vendor.path}`,
    ...(vendor.description && { description: vendor.description }),
    ...(vendor.priceRange && { priceRange: vendor.priceRange }),
    ...(vendor.images?.length ? { image: vendor.images } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: [vendor.address, vendor.areaName].filter(Boolean).join(", "),
      addressLocality: "Ghaziabad",
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    // No aggregateRating: there are no real reviews to base one on.
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
  };
}
