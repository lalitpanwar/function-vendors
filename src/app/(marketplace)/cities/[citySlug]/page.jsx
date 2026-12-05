import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";

import { HeroPill, PageHero } from "@/components/marketplace/PageHero";
import { MarketplaceEmptyState } from "@/components/marketplace/MarketplaceEmptyState";
import { ProfessionTile } from "@/components/marketplace/ProfessionTile";
import { getCityLanding } from "@/services/marketplace/get-city-landing.service";
import { ROUTES } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { collectionPageNode, itemListNode, schemaGraph } from "@/lib/schema";
import { citySeo } from "@/lib/seo-templates";
import { TrackVisit } from "@/components/marketplace/TrackVisit";

export async function generateMetadata({ params }) {
  const { citySlug } = await params;
  const data = await getCityLanding(citySlug);
  if (!data) return {};

  return buildMetadata({ ...citySeo(data), path: ROUTES.marketplace.cityHub(citySlug) });
}

export default async function CityLandingPage({ params }) {
  const { citySlug } = await params;
  const data = await getCityLanding(citySlug);

  if (!data) {
    notFound();
  }

  const { city, professions } = data;

  const seo = citySeo(data);

  return (
    <div>
      <JsonLd
        data={schemaGraph(
          collectionPageNode({
            path: ROUTES.marketplace.cityHub(citySlug),
            name: `Services in ${city.name}`,
            description: seo.description,
            about: { "@type": "City", name: city.name },
            items: itemListNode(
              professions.map(({ profession }) => ({
                name: `${profession.name}s in ${city.name}`,
                path: ROUTES.marketplace.professionCity(profession.slug, citySlug),
              })),
            ),
          }),
        )}
      />
      <TrackVisit cityId={data.city.id} />
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Cities", href: ROUTES.marketplace.cities },
          { label: city.name },
        ]}
        title={`All services in ${city.name}`}
        subtitle={`Choose a service to see verified professionals in ${city.name}.`}
        meta={city.state?.name && <HeroPill icon={MapPin}>{city.state.name}</HeroPill>}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {professions.length === 0 ? (
          <MarketplaceEmptyState
            title={`No professionals in ${city.name} yet`}
            description="We're verifying new professionals every week. Meanwhile, try a nearby city."
            actionLabel="Browse all cities"
            actionHref={ROUTES.marketplace.cities}
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {professions.map(({ profession, count }) => (
              <ProfessionTile
                key={profession.id}
                slug={profession.slug}
                name={profession.name}
                href={ROUTES.marketplace.professionCity(profession.slug, citySlug)}
                count={count}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
