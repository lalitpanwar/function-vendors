import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProfessionalSearchBar } from "@/components/marketplace/ProfessionalSearchBar";
import { ROUTES } from "@/lib/routes";

/**
 * Shown on a profile when there are no other professionals of the same trade
 * in the same city — a search box pre-filled with that trade + city (submits
 * straight to /professionals?profession=&city=), plus a one-tap link to the
 * same trade in every city.
 */
export function FindMoreProfessionals({ professions, cities, profession, cityId }) {
  const trade = profession ? `${profession.name.toLowerCase()}s` : "professionals";
  const allOfTradeHref = profession
    ? `${ROUTES.marketplace.professionals}?profession=${encodeURIComponent(profession.id)}`
    : ROUTES.marketplace.professionals;

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-ink sm:text-xl">Looking for more options?</h2>
          <p className="text-sm text-muted-foreground">Search verified professionals by service and city.</p>
        </div>
        <Link href={allOfTradeHref} className="inline-flex items-center gap-1 text-sm font-semibold text-foreground hover:underline">
          See all {trade}
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <ProfessionalSearchBar
        compact
        professions={professions}
        cities={cities}
        initialProfessionId={profession?.id}
        initialCityId={cityId}
      />
    </section>
  );
}
