import Link from "next/link";
import { MapPin } from "lucide-react";

/**
 * "Also serving: Nandgram, Sector 62..." row — links to the locality-level
 * SEO page. Only localities that actually have a matching professional are
 * passed in (see get-city-profession-listing.service.js), not every
 * locality of the city.
 */
export function LocalityChips({ professionSlug, citySlug, localities }) {
  if (!localities || localities.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2.5">
      <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">Narrow down by locality</p>
      <div className="flex flex-wrap items-center gap-2">
        {localities.map(({ locality, count }) => (
          <Link
            key={locality.id}
            href={`/${professionSlug}/${citySlug}/${locality.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-sm font-medium text-brown transition-colors hover:border-foreground/25 hover:text-foreground"
          >
            <MapPin className="size-3.5 text-muted-foreground" />
            {locality.name}
            <span className="rounded-full bg-secondary px-1.5 text-xs text-foreground">{count}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
