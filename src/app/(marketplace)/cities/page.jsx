import { PageHero } from "@/components/marketplace/PageHero";
import { CitySearchBrowser } from "@/components/marketplace/CitySearchBrowser";
import { getCitiesIndex } from "@/services/marketplace/get-cities-index.service";
import { ROUTES } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { collectionPageNode, itemListNode, schemaGraph } from "@/lib/schema";
import { citiesIndexSeo } from "@/lib/seo-templates";

export async function generateMetadata() {
  const statesWithCities = await getCitiesIndex();
  return buildMetadata({ ...citiesIndexSeo({ statesWithCities }), path: ROUTES.marketplace.cities });
}

export default async function CitiesIndexPage() {
  const statesWithCities = await getCitiesIndex();
  const seo = citiesIndexSeo({ statesWithCities });

  return (
    <div>
      <JsonLd
        data={schemaGraph(
          collectionPageNode({
            path: ROUTES.marketplace.cities,
            name: "Cities we serve",
            description: seo.description,
            items: itemListNode(
              statesWithCities.flatMap(({ cities }) =>
                cities.map((city) => ({ name: city.name, path: ROUTES.marketplace.cityHub(city.slug) })),
              ),
            ),
          }),
        )}
      />
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cities" }]}
        title="Browse cities"
        subtitle="Search your city, or browse by state."
      />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <CitySearchBrowser statesWithCities={statesWithCities} />
      </div>
    </div>
  );
}
