import { notFound } from "next/navigation";
import { BadgeCheck, MapPin } from "lucide-react";

import { HeroPill, PageHero } from "@/components/marketplace/PageHero";
import { MarketplaceEmptyState } from "@/components/marketplace/MarketplaceEmptyState";
import { ProfessionalCard, ProfessionalGrid } from "@/components/marketplace/ProfessionalCard";
import { ProfessionCitySwitcher } from "@/components/marketplace/ProfessionCitySwitcher";
import { ProfessionIcon } from "@/components/marketplace/ProfessionTile";
import { LocalityChips } from "@/components/marketplace/LocalityChips";
import { getCityProfessionListing } from "@/services/marketplace/get-city-profession-listing.service";
import { getSearchOptions } from "@/services/marketplace/get-search-options.service";
import { ROUTES } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { collectionPageNode, professionalListNode, schemaGraph } from "@/lib/schema";
import { professionCitySeo } from "@/lib/seo-templates";
import { TrackVisit } from "@/components/marketplace/TrackVisit";

export async function generateMetadata({ params }) {
  const { professionSlug, citySlug } = await params;
  const data = await getCityProfessionListing(professionSlug, citySlug);
  if (!data) return {};

  return buildMetadata({
    ...professionCitySeo(data),
    path: ROUTES.marketplace.professionCity(professionSlug, citySlug),
  });
}

export default async function CityProfessionListingPage({ params }) {
  const { professionSlug, citySlug } = await params;

  const [data, { professions, cities }] = await Promise.all([
    getCityProfessionListing(professionSlug, citySlug),
    getSearchOptions(),
  ]);

  if (!data) {
    notFound();
  }

  const { profession, city, professionals, localities } = data;
  // The switcher lists only cities with professionals; keep the current one
  // selectable even if it has none yet.
  const switcherCities = cities.some((c) => c.id === city.id) ? cities : [city, ...cities];

  const seo = professionCitySeo(data);

  return (
    <div>
      <JsonLd
        data={schemaGraph(
          collectionPageNode({
            path: ROUTES.marketplace.professionCity(professionSlug, citySlug),
            name: `${profession.name}s in ${city.name}`,
            description: seo.description,
            about: { "@type": "Thing", name: profession.name },
            items: professionalListNode(professionals, { professionId: profession.id }),
          }),
        )}
      />
      <TrackVisit professionId={profession.id} cityId={city.id} />
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: profession.name, href: ROUTES.marketplace.professionPillar(professionSlug) },
          { label: city.name },
        ]}
        icon={<ProfessionIcon slug={professionSlug} size="lg" className="hidden sm:flex" />}
        eyebrow={`${profession.name} · ${city.name}`}
        title={`${profession.name}s in ${city.name}`}
        subtitle={`Verified local ${profession.name.toLowerCase()}s, ready to help. Compare and call directly.`}
        meta={
          <>
            <HeroPill icon={BadgeCheck}>
              {professionals.length} verified {professionals.length === 1 ? "pro" : "pros"}
            </HeroPill>
            <HeroPill icon={MapPin}>{city.name}</HeroPill>
          </>
        }
      >
        <ProfessionCitySwitcher
          professions={professions}
          cities={switcherCities}
          currentProfessionSlug={professionSlug}
          currentCitySlug={citySlug}
        />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <LocalityChips professionSlug={professionSlug} citySlug={citySlug} localities={localities} />

        {professionals.length === 0 ? (
          <MarketplaceEmptyState
            title={`No ${profession.name.toLowerCase()}s in ${city.name} yet`}
            description="We're adding verified professionals every week. Try another city for this service."
            actionLabel={`${profession.name}s in other cities`}
            actionHref={ROUTES.marketplace.professionPillar(professionSlug)}
          />
        ) : (
          <ProfessionalGrid>
            {professionals.map((professional) => (
              <ProfessionalCard key={professional.id} professional={professional} professionId={profession.id} />
            ))}
          </ProfessionalGrid>
        )}
      </div>
    </div>
  );
}
