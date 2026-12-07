import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CATEGORY_ICONS } from "@/components/public/category-icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { VendorCard } from "@/components/public/VendorCard";
import { PageHero } from "@/components/public/ui";
import { VendorGrid } from "@/components/public/VendorTile";
import { areaFromSlug, areaPath, categoryFromSlug, categoryPath, listingPath, rupees } from "@/lib/public-urls";
import { summarizeRates } from "@/lib/rate-summary";
import { breadcrumbSchema, faqSchema, itemListSchema } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { buildMetadata } from "@/lib/seo";
import { AREA_META, CATEGORY_META, AREAS, VENUE_WORDS } from "@/lib/taxonomy";
import { listLivePairs, listLiveVendors, countLiveByAreaInCategory } from "@/repositories/vendor/public.repository";

export const revalidate = 3600;
export const dynamicParams = true;

// First URL segment is the area, second the category (/ghukna/marriage-hall). The
// names must match the sibling /[slug] (category) route: Next requires one param name per level.
type Params = { slug: string; second: string };

// Pairs that already have a live vendor are built ahead; any other pair is
// rendered on first visit and cached (ISR). Without a database at build time, none are prebuilt.
export async function generateStaticParams(): Promise<Params[]> {
  try {
    const pairs = await listLivePairs();
    return pairs.map((pair) => ({ slug: AREA_META[pair.area].slug, second: CATEGORY_META[pair.category].slug }));
  } catch {
    return [];
  }
}

function resolve(params: Params) {
  const area = areaFromSlug(params.slug);
  const category = categoryFromSlug(params.second);
  return area && category ? { area, category } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const found = resolve(await params);
  if (!found) return {};
  const vendors = await listLiveVendors({ area: found.area, category: found.category });
  const name = `${AREA_META[found.area].hi} में ${CATEGORY_META[found.category].hi}`;
  const path = listingPath(found.area, found.category);
  return buildMetadata({
    title: found.category === "MARRIAGE_HALL" ? `${AREA_META[found.area].hi} में मैरिज होम, बैंक्वेट, लॉन - रेट` : `${name} - रेट और फोन नंबर`,
    description: `${name}${found.category === "MARRIAGE_HALL" ? ` (${VENUE_WORDS})` : ""}: ${vendors.length} वेंडर, रेट और फोन नंबर के साथ। रेट की तुलना करें और सीधे कॉल करें।`,
    path,
    // A page with no live vendor is thin: keep it out of search results.
    noindex: vendors.length === 0,
  });
}

export default async function ListingPage({ params }: { params: Promise<Params> }) {
  const found = resolve(await params);
  if (!found) notFound();
  const { area, category } = found;

  const [vendors, byArea] = await Promise.all([listLiveVendors({ area, category }), countLiveByAreaInCategory(category)]);
  const rates = summarizeRates(vendors);
  const areaName = AREA_META[area].hi;
  const categoryName = CATEGORY_META[category].hi;

  const faq = [
    ...(rates.length
      ? [
          {
            question: `${areaName} में ${categoryName} का रेट कितना है?`,
            answer: `यहाँ जुड़े ${vendors.length} वेंडर के रेट ${rupees(Math.min(...rates.map((r) => r.min)))} से ${rupees(Math.max(...rates.map((r) => r.max)))} तक हैं, काम के हिसाब से। अंतिम रेट वेंडर से फोन पर पूछ लें।`,
          },
        ]
      : []),
    ...(vendors.length
      ? [
          {
            question: `${areaName} में कितने ${categoryName} वेंडर मिलेंगे?`,
            answer: `अभी ${vendors.length} वेंडर जुड़े हैं। हर वेंडर के साथ फोन नंबर दिया है।`,
          },
        ]
      : []),
  ];

  const Icon = CATEGORY_ICONS[category];

  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: "होम", path: "/" },
          { name: categoryName, path: categoryPath(category) },
          { name: `${areaName} में ${categoryName}`, path: listingPath(area, category) },
        ])}
      />
      {vendors.length > 0 && <JsonLd data={itemListSchema(`${areaName} में ${categoryName}`, vendors)} />}
      {faq.length > 0 && <JsonLd data={faqSchema(faq)} />}

      <PageHero
        crumbs={[{ label: "होम", href: "/" }, { label: categoryName, href: categoryPath(category) }, { label: areaName }]}
        icon={
          <span className="hidden size-16 shrink-0 items-center justify-center rounded-lg bg-primary text-white sm:flex">
            <Icon className="size-8" />
          </span>
        }
        title={`${areaName} में ${categoryName}`}
        subtitle={
          category === "MARRIAGE_HALL" && vendors.length > 0
            ? `${areaName} और आसपास के ${VENUE_WORDS}। रेट देखें और सीधे कॉल करें।`
            : vendors.length > 0
            ? `${areaName} और आसपास के ${vendors.length} ${categoryName} वेंडर। रेट देखें और सीधे कॉल करें।`
            : `${areaName} में ${categoryName} के वेंडर जल्द जुड़ेंगे।`
        }
      >
        <div className="flex flex-wrap gap-2 pt-1">
          {AREAS.filter((item) => item !== "OTHER").map((item) => (
            <Link
              key={item}
              href={listingPath(item, category)}
              aria-current={item === area ? "page" : undefined}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                item === area ? "border-primary bg-primary text-white" : "border-[#d5d9e0] bg-white text-[#374151] hover:border-primary hover:text-primary",
              )}
            >
              {AREA_META[item].hi}
              <span className={cn("ml-1.5 text-xs font-normal", item === area ? "text-white/80" : "text-muted-foreground")}>{byArea.get(item) ?? 0}</span>
            </Link>
          ))}
        </div>
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        {/* Vendors first: they are what the visitor came for. */}
        {vendors.length > 0 ? (
          <section aria-label="वेंडर">
            <VendorGrid>
              {vendors.map((vendor, index) => (
                <VendorCard key={vendor.id} vendor={vendor} eager={index < 3} />
              ))}
            </VendorGrid>
          </section>
        ) : (
          <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
            अभी इस इलाके में कोई वेंडर नहीं जुड़ा।{" "}
            <Link href={categoryPath(category)} className="text-primary underline">
              दूसरे इलाके देखें
            </Link>
          </p>
        )}

        {rates.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-extrabold text-ink">{areaName} में रेट का अंदाज़ा</h2>
            <ul className="grid overflow-hidden rounded-2xl border bg-white px-5 sm:grid-cols-2 sm:gap-x-12 sm:px-6">
              {rates.map((rate) => (
                <li key={`${rate.name}-${rate.unit}`} className="-mt-px flex items-center justify-between gap-4 border-t py-4">
                  <span className="text-[#374151]">{rate.name}</span>
                  <span className="shrink-0 text-right">
                    <span className="block font-semibold text-ink">
                      {rupees(rate.min)}
                      {rate.max > rate.min ? ` - ${rupees(rate.max)}` : ""}
                    </span>
                    <span className="block text-xs text-muted-foreground">{rate.unit}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {faq.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-extrabold text-ink">अक्सर पूछे जाने वाले सवाल</h2>
            <div className="divide-y rounded-2xl border bg-white px-5 sm:px-6">
              {faq.map((item) => (
                <div key={item.question} className="py-5">
                  <h3 className="font-semibold text-ink">{item.question}</h3>
                  <p className="mt-1.5 max-w-3xl leading-7 text-muted-foreground">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="text-sm">
          <Link href={areaPath(area)} className="font-semibold text-ink hover:text-primary hover:underline">
            {areaName} के सभी वेंडर देखें →
          </Link>
        </p>
      </div>
    </main>
  );
}
