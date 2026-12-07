import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { VenueKinds } from "@/components/public/VenueKinds";
import { JsonLd } from "@/components/seo/JsonLd";
import { CATEGORY_ICONS } from "@/components/public/category-icons";
import { VendorCard } from "@/components/public/VendorCard";
import { PageHero } from "@/components/public/ui";
import { VendorGrid } from "@/components/public/VendorTile";
import { categoryFromSlug, categoryPath, listingPath } from "@/lib/public-urls";
import { breadcrumbSchema, itemListSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META, VENUE_WORDS } from "@/lib/taxonomy";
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
  return buildMetadata({
    // People search for the venue words, not the category name.
    title: category === "MARRIAGE_HALL" ? "शादी के लिए मैरिज होम, बैंक्वेट हॉल, लॉन - गाज़ियाबाद" : `${name} - घूकना, नंदग्राम, सिहानी`,
    description: `गाज़ियाबाद के घूकना, नंदग्राम, सिहानी में ${category === "MARRIAGE_HALL" ? VENUE_WORDS : name} के वेंडर, रेट और फोन नंबर के साथ। अपना इलाका चुनें और सीधे कॉल करें।`,
    path: categoryPath(category),
  });
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const category = categoryFromSlug((await params).slug);
  if (!category) notFound();
  const name = CATEGORY_META[category].hi;

  const [vendors, byArea] = await Promise.all([listLiveVendors({ category }), countLiveByAreaInCategory(category)]);

  const Icon = CATEGORY_ICONS[category];

  return (
    <main>
      <JsonLd data={breadcrumbSchema([{ name: "होम", path: "/" }, { name, path: categoryPath(category) }])} />
      {vendors.length > 0 && <JsonLd data={itemListSchema(name, vendors)} />}
      <PageHero
        crumbs={[{ label: "होम", href: "/" }, { label: name }]}
        icon={
          <span className="hidden size-16 shrink-0 items-center justify-center rounded-lg bg-primary text-white sm:flex">
            <Icon className="size-8" />
          </span>
        }
        title={name}
        subtitle={category === "MARRIAGE_HALL" ? `${VENUE_WORDS}। शादी और हर फंक्शन के लिए ${vendors.length} जगह।` : vendors.length > 0 ? `${vendors.length} वेंडर। अपना इलाका चुनें या नीचे सब देखें।` : "इस कैटेगरी के वेंडर जल्द जुड़ेंगे।"}
      >
        <div className="flex flex-wrap gap-2 pt-1">
          {AREAS.filter((area) => area !== "OTHER").map((area) => (
            <Link key={area} href={listingPath(area, category)} className="rounded-full border border-[#d5d9e0] bg-white px-4 py-1.5 text-sm font-medium text-[#374151] transition-colors hover:border-primary hover:text-primary">
              {AREA_META[area].hi}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">{byArea.get(area) ?? 0}</span>
            </Link>
          ))}
        </div>
      </PageHero>

      {vendors.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10" aria-label="वेंडर">
          <VendorGrid>
            {vendors.map((vendor, index) => (
              <VendorCard key={vendor.id} vendor={vendor} eager={index < 3} />
            ))}
          </VendorGrid>
        </section>
      )}

      {category === "MARRIAGE_HALL" && (
        <section className="mx-auto max-w-6xl space-y-4 px-4 pb-12">
          <h2 className="font-display text-xl font-extrabold text-ink">किस तरह की जगह चाहिए?</h2>
          <div className="rounded-2xl border bg-white px-5 sm:px-6">
            <VenueKinds />
          </div>
        </section>
      )}
    </main>
  );
}
