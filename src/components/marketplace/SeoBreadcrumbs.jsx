import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { SITE_URL } from "@/lib/site-url";
import { toJsonLd } from "@/lib/json-ld";

/**
 * Visible breadcrumb nav + BreadcrumbList JSON-LD for the SEO marketplace
 * pages. `items` is ordered root-to-current: [{ label, href }], `href`
 * omitted (or falsy) on the last/current item.
 */
export function SeoBreadcrumbs({ items }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href && { item: `${SITE_URL}${item.href}` }),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      {/* One line on phones: smaller text, and only the current page name gets cut with "...". */}
      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 items-center gap-0.5 text-xs text-muted-foreground sm:gap-1 sm:text-sm"
      >
        {items.map((item, index) => (
          <span
            key={`${item.label}-${index}`}
            className={`flex items-center gap-0.5 sm:gap-1 ${item.href ? "shrink-0" : "min-w-0"}`}
          >
            {index > 0 && <ChevronRight className="size-3 shrink-0 opacity-60 sm:size-3.5" />}
            {item.href ? (
              <Link href={item.href} className="font-medium hover:text-foreground hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className="truncate font-semibold text-ink">{item.label}</span>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
