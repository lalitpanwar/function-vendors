import { notFound } from "next/navigation";
import { BadgeCheck, MapPin } from "lucide-react";

import { HeroPill, PageHero } from "@/components/marketplace/PageHero";
import { MarketplaceEmptyState } from "@/components/marketplace/MarketplaceEmptyState";
import { ProfessionalCard, ProfessionalGrid } from "@/components/marketplace/ProfessionalCard";
import { ProfessionIcon } from "@/components/marketplace/ProfessionTile";
import { getLocalityListing } from "@/services/marketplace/get-locality-listing.service";
import { ROUTES } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { collectionPageNode, professionalListNode, schemaGraph } from "@/lib/schema";
import { localitySeo } from "@/lib/seo-templates";
import { TrackVisit } from "@/components/marketplace/TrackVisit";

export async function generateMetadata({ params }) {
  const { professionSlug, citySlug, localitySlug } = await params;
  const data = await getLocalityListing(professionSlug, citySlug, localitySlug);
  if (!data) return {};

  return buildMetadata({
    ...localitySeo(data),
    path: ROUTES.marketplace.professionCityLocality(professionSlug, citySlug, localitySlug),
  });
}

export default async function LocalityListingPage({ params }) {
  const { professionSlug, citySlug, localitySlug } = await params;
  const data = await getLocalityListing(professionSlug, citySlug, localitySlug);

  if (!data) {
    notFound();
  }

  const { profession, city, locality, professionals } = data;

  const seo = localitySeo(data);

  return (
    <div>
      <JsonLd
        data={schemaGraph(
          collectionPageNode({
            path: ROUTES.marketplace.professionCityLocality(professionSlug, citySlug, localitySlug),
            name: `${profession.name}s in ${locality.name}, ${city.name}`,
            description: seo.description,
            about: { "@type": "Thing", name: profession.name },
            items: professionalListNode(professionals, { professionId: profession.id }),
          }),
        )}
      />
      <TrackVisit professionId={data.profession.id} cityId={data.city.id} />
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: profession.name, href: ROUTES.marketplace.professionPillar(professionSlug) },
          { label: city.name, href: ROUTES.marketplace.professionCity(professionSlug, citySlug) },
          { label: locality.name },
        ]}
        icon={<ProfessionIcon slug={professionSlug} size="lg" className="hidden sm:flex" />}
        eyebrow={`${profession.name} · ${locality.name}`}
        title={`${profession.name}s in ${locality.name}, ${city.name}`}
        subtitle={`Verified ${profession.name.toLowerCase()}s who serve ${locality.name}, including those who cover all of ${city.name}.`}
        meta={
          <>
            <HeroPill icon={BadgeCheck}>
              {professionals.length} verified {professionals.length === 1 ? "pro" : "pros"}
            </HeroPill>
            <HeroPill icon={MapPin}>
              {locality.name}, {city.name}
            </HeroPill>
          </>
        }
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {professionals.length === 0 ? (
          <MarketplaceEmptyState
            title={`No ${profession.name.toLowerCase()}s in ${locality.name} yet`}
            description={`Try professionals across all of ${city.name}. Many of them cover the whole city.`}
            actionLabel={`${profession.name}s in ${city.name}`}
            actionHref={ROUTES.marketplace.professionCity(professionSlug, citySlug)}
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
