import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BadgeCheck, Building2, MapPin } from "lucide-react";

import { HeroPill, PageHero } from "@/components/marketplace/PageHero";
import { MarketplaceEmptyState } from "@/components/marketplace/MarketplaceEmptyState";
import { ProfessionIcon } from "@/components/marketplace/ProfessionTile";
import { getProfessionLanding } from "@/services/marketplace/get-profession-landing.service";
import { ROUTES } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { collectionPageNode, itemListNode, schemaGraph } from "@/lib/schema";
import { professionSeo } from "@/lib/seo-templates";
import { TrackVisit } from "@/components/marketplace/TrackVisit";

export async function generateMetadata({ params }) {
  const { professionSlug } = await params;
  const data = await getProfessionLanding(professionSlug);
  if (!data) return {};

  return buildMetadata({ ...professionSeo(data), path: ROUTES.marketplace.professionPillar(professionSlug) });
}

export default async function ProfessionLandingPage({ params }) {
  const { professionSlug } = await params;
  const data = await getProfessionLanding(professionSlug);

  if (!data) {
    notFound();
  }

  const { profession, cities } = data;
  const totalPros = cities.reduce((sum, { count }) => sum + count, 0);

  const seo = professionSeo(data);
  const path = ROUTES.marketplace.professionPillar(professionSlug);

  return (
    <div>
      <JsonLd
        data={schemaGraph(
          collectionPageNode({
            path,
            name: `${profession.name}s near you`,
            description: seo.description,
            about: { "@type": "Thing", name: profession.name },
            items: itemListNode(
              cities.map(({ city }) => ({
                name: `${profession.name}s in ${city.name}`,
                path: ROUTES.marketplace.professionCity(professionSlug, city.slug),
              })),
            ),
          }),
        )}
      />
      <TrackVisit professionId={data.profession.id} />
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: profession.name }]}
        icon={<ProfessionIcon slug={professionSlug} size="lg" className="hidden sm:flex" />}
        eyebrow="Choose your city"
        title={`${profession.name}s near you`}
        subtitle={`Pick your city to see verified ${profession.name.toLowerCase()}s, their prices and the areas they cover.`}
        meta={
          cities.length > 0 && (
            <>
              <HeroPill icon={BadgeCheck}>
                {totalPros} verified {totalPros === 1 ? "pro" : "pros"}
              </HeroPill>
              <HeroPill icon={Building2}>
                {cities.length} {cities.length === 1 ? "city" : "cities"}
              </HeroPill>
            </>
          )
        }
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {cities.length === 0 ? (
          <MarketplaceEmptyState
            title={`No ${profession.name.toLowerCase()}s listed yet`}
            description="We're verifying new professionals every week. Meanwhile, try another service."
            actionLabel="Browse all services"
            actionHref={ROUTES.marketplace.home}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map(({ city, count }) => (
              <Link
                key={city.id}
                href={ROUTES.marketplace.professionCity(professionSlug, city.slug)}
                className="group flex items-center gap-4 rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-lg hover:shadow-black/5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <MapPin className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display font-bold text-ink">{city.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{city.state?.name}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-bold text-ink">{count}</p>
                  <p className="text-xs text-muted-foreground">{count === 1 ? "pro" : "pros"}</p>
                </div>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
