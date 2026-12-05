import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CategoryCard } from "@/components/public/CategoryCard";
import { PageHero } from "@/components/public/ui";
import { JsonLd } from "@/components/seo/JsonLd";
import { areaFromSlug, areaPath, listingPath } from "@/lib/public-urls";
import { breadcrumbSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/seo";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";
import { countLiveByCategoryInArea } from "@/repositories/vendor/public.repository";

export const revalidate = 3600;
export const dynamicParams = true;

type Params = { area: string };

export async function generateStaticParams(): Promise<Params[]> {
  return AREAS.map((area) => ({ area: AREA_META[area].slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const area = areaFromSlug((await params).area);
  if (!area) return {};
  const name = AREA_META[area].hi;
  return {
    title: `${name} के वेंडर - मैरिज हॉल, टेंट, हलवाई | ${SITE_NAME}`,
    description: `${name} में शादी, सगाई और हर फंक्शन के वेंडर: रेट और फोन नंबर के साथ।`,
    alternates: { canonical: areaPath(area) },
  };
}

export default async function AreaPage({ params }: { params: Promise<Params> }) {
  const area = areaFromSlug((await params).area);
  if (!area) notFound();
  const name = AREA_META[area].hi;
  const counts = await countLiveByCategoryInArea(area);

  return (
    <main>
      <JsonLd data={breadcrumbSchema([{ name: "होम", path: "/" }, { name, path: areaPath(area) }])} />
      <PageHero crumbs={[{ label: "होम", href: "/" }, { label: name }]} title={`${name} के वेंडर`} subtitle="क्या चाहिए? कैटेगरी चुनें।" />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.filter((category) => category !== "OTHER").map((category) => (
            <CategoryCard key={category} category={category} href={listingPath(area, category)} count={counts.get(category) ?? 0} />
          ))}
        </div>
      </div>
    </main>
  );
}
