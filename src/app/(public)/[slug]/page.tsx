import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/JsonLd";
import { VendorCard } from "@/components/public/VendorCard";
import { categoryFromSlug, categoryPath, listingPath } from "@/lib/public-urls";
import { breadcrumbSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/seo";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";
import { countLiveByAreaInCategory, listLiveVendors } from "@/repositories/vendor/public.repository";

export const revalidate = 3600;
export const dynamicParams = true;

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return CATEGORIES.map((category) => ({ slug: CATEGORY_META[category].slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const category = categoryFromSlug((await params).slug);
  if (!category) return {};
  const name = CATEGORY_META[category].hi;
  return {
    title: `${name} - घूकना, नंदग्राम, सिहानी | ${SITE_NAME}`,
    description: `${name} के वेंडर: रेट और फोन नंबर के साथ। अपना इलाका चुनें और सीधे कॉल या WhatsApp करें।`,
    alternates: { canonical: categoryPath(category) },
  };
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const category = categoryFromSlug((await params).slug);
  if (!category) notFound();
  const name = CATEGORY_META[category].hi;

  const [vendors, byArea] = await Promise.all([listLiveVendors({ category }), countLiveByAreaInCategory(category)]);

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <JsonLd data={breadcrumbSchema([{ name: "होम", path: "/" }, { name, path: categoryPath(category) }])} />

      <nav aria-label="breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">होम</Link> / {name}
      </nav>

      <header className="space-y-2">
        <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{name}</h1>
        <p className="text-muted-foreground">
          {vendors.length > 0 ? `${vendors.length} वेंडर। अपना इलाका चुनें या नीचे सब देखें।` : "इस कैटेगरी के वेंडर जल्द जुड़ेंगे।"}
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">इलाके के हिसाब से</h2>
        <div className="flex flex-wrap gap-2">
          {AREAS.filter((area) => area !== "OTHER").map((area) => (
            <Link key={area} href={listingPath(area, category)} className="rounded-full border bg-card px-4 py-2 text-sm font-medium hover:border-logo hover:bg-logo/5">
              {AREA_META[area].hi}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">{byArea.get(area) ?? 0}</span>
            </Link>
          ))}
        </div>
      </section>

      {vendors.length > 0 && (
        <section className="grid gap-4 sm:grid-cols-2" aria-label="वेंडर">
          {vendors.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </section>
      )}
    </main>
  );
}
