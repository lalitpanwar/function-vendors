import Link from "next/link";
import { X } from "lucide-react";

import { PageHero } from "@/components/marketplace/PageHero";
import { MarketplaceEmptyState } from "@/components/marketplace/MarketplaceEmptyState";
import { MarketplacePagination } from "@/components/marketplace/MarketplacePagination";
import { ProfessionalCard, ProfessionalGrid } from "@/components/marketplace/ProfessionalCard";
import { ProfessionalSearchBar } from "@/components/marketplace/ProfessionalSearchBar";
import { searchProfessionals } from "@/services/marketplace/search-professionals.service";
import { getSearchOptions } from "@/services/marketplace/get-search-options.service";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { buildMetadata } from "@/lib/seo";
import { searchSeo } from "@/lib/seo-templates";
import { JsonLd } from "@/components/seo/JsonLd";
import { collectionPageNode, professionalListNode, schemaGraph } from "@/lib/schema";
import { TrackVisit } from "@/components/marketplace/TrackVisit";

export async function generateMetadata({ searchParams }) {
  const { profession, city, page } = await searchParams;
  // Filtered / paged result lists are thin duplicates of the
  // /<profession>/<city> landing pages — keep them out of the index.
  return buildMetadata({
    ...searchSeo({ filtered: Boolean(profession || city || page) }),
    path: ROUTES.marketplace.professionals,
  });
}

function searchHref({ professionId, cityId }) {
  const params = new URLSearchParams();
  if (professionId) params.set("profession", professionId);
  if (cityId) params.set("city", cityId);
  const query = params.toString();
  return query ? `${ROUTES.marketplace.professionals}?${query}` : ROUTES.marketplace.professionals;
}

/**
 * One-tap service filter — a horizontally scrolling row on phones, so
 * switching trade never needs the dropdown. Keeps the chosen city.
 */
function ProfessionChips({ professions, professionId, cityId }) {
  const chips = [{ id: null, name: "All services" }, ...professions];

  return (
    <nav
      aria-label="Filter by service"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {chips.map((chip) => {
        const active = (chip.id ?? null) === (professionId ?? null);
        return (
          <Link
            key={chip.id ?? "all"}
            // One filtered search per chip would be prefetched on every visit.
            prefetch={false}
            href={searchHref({ professionId: chip.id, cityId })}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
              active
                ? "border-foreground bg-foreground text-background"
                : "border-brand-line bg-white text-brown hover:border-foreground/25",
            )}
          >
            {chip.name}
          </Link>
        );
      })}
    </nav>
  );
}

export default async function ProfessionalsSearchPage({ searchParams }) {
  const { profession: professionId, city: cityId, page } = await searchParams;

  const [{ professions, cities }, results] = await Promise.all([
    getSearchOptions(),
    searchProfessionals({ professionId, cityId, page }),
  ]);

  const { professionals, currentPage, totalPages, totalCount } = results;
  const professionName = professions.find((p) => p.id === professionId)?.name;
  const cityName = cities.find((c) => c.id === cityId)?.name;
  const hasFilters = Boolean(professionId || cityId);
  const title =
    professionName && cityName
      ? `${professionName}s in ${cityName}`
      : professionName
        ? `${professionName}s near you`
        : cityName
          ? `Professionals in ${cityName}`
          : "Find a professional";

  const seo = searchSeo({ filtered: hasFilters || Boolean(page) });

  return (
    <div>
      {/* Only the plain directory carries list markup; filtered views are noindex. */}
      {!seo.noindex && professionals.length > 0 && (
        <JsonLd
          data={schemaGraph(
            collectionPageNode({
              path: ROUTES.marketplace.professionals,
              name: "Find a professional",
              description: seo.description,
              items: professionalListNode(professionals, { professionId: professionId }),
            }),
          )}
        />
      )}
      <TrackVisit professionId={professionId} cityId={cityId} />
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Professionals" }]}
        title={title}
        subtitle="Verified local professionals, ready to help."
      >
        <div className="max-w-4xl space-y-3">
          {/* Keyed on the filters so the fields reset when the URL changes (back/forward). */}
          <ProfessionalSearchBar
            key={`${professionId ?? ""}-${cityId ?? ""}`}
            compact
            professions={professions}
            cities={cities}
            initialProfessionId={professionId}
            initialCityId={cityId}
          />
          <ProfessionChips professions={professions} professionId={professionId} cityId={cityId} />
        </div>
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        <div className="flex items-center justify-between gap-3 text-sm">
          <p className="text-muted-foreground">
            <span className="font-semibold text-foreground">{totalCount}</span>{" "}
            {totalCount === 1 ? "professional" : "professionals"}
            {cityName ? ` in ${cityName}` : ""}
          </p>
          {hasFilters && (
            <Link
              href={ROUTES.marketplace.professionals}
              className="inline-flex items-center gap-1 font-medium text-foreground hover:underline"
            >
              <X className="size-3.5" />
              Clear filters
            </Link>
          )}
        </div>

        {professionals.length === 0 ? (
          <MarketplaceEmptyState
            title="No professionals found"
            description="Try a different service or city, or check back soon as more professionals join."
            actionLabel="Clear filters"
            actionHref={ROUTES.marketplace.professionals}
          />
        ) : (
          <>
            <ProfessionalGrid>
              {professionals.map((professional) => (
                <ProfessionalCard key={professional.id} professional={professional} professionId={professionId} />
              ))}
            </ProfessionalGrid>

            <MarketplacePagination
              basePath={ROUTES.marketplace.professionals}
              currentPage={currentPage}
              totalPages={totalPages}
              extraParams={{ profession: professionId, city: cityId }}
            />
          </>
        )}
      </div>
    </div>
  );
}
