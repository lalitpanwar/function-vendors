import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CATEGORY_ICONS } from "@/components/public/category-icons";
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
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <JsonLd data={breadcrumbSchema([{ name: "होम", path: "/" }, { name, path: areaPath(area) }])} />

      <nav aria-label="breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">होम</Link> / {name}
      </nav>

      <header className="space-y-2">
        <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{name} के वेंडर</h1>
        <p className="text-muted-foreground">क्या चाहिए? कैटेगरी चुनें।</p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {CATEGORIES.filter((category) => category !== "OTHER").map((category) => {
          const Icon = CATEGORY_ICONS[category];
          const count = counts.get(category) ?? 0;
          return (
            <Link key={category} href={listingPath(area, category)} className="flex items-center gap-3 rounded-xl border bg-card p-3 hover:border-logo hover:bg-logo/5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-logo/10 text-logo">
                <Icon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm leading-tight font-medium">{CATEGORY_META[category].hi}</span>
                <span className="block text-xs text-muted-foreground">{count > 0 ? `${count} वेंडर` : "जल्द"}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
