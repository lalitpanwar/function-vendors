/** schema.org JSON-LD builders. Render with <JsonLd data={...} />, which escapes "<". */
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
  phone: string;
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
    telephone: `+91${vendor.phone}`,
    ...(vendor.description && { description: vendor.description }),
    ...(vendor.priceRange && { priceRange: vendor.priceRange }),
    ...(vendor.images?.length ? { image: vendor.images } : {}),
    address: {
      "@type": "PostalAddress",
      ...(vendor.address && { streetAddress: vendor.address }),
      addressLocality: vendor.areaName,
      addressRegion: "Ghaziabad",
      addressCountry: "IN",
    },
    // No aggregateRating: there are no real reviews to base one on.
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
  };
}
