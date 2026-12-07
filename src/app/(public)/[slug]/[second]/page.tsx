import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/JsonLd";
import { CATEGORY_ICONS } from "@/components/public/category-icons";
import { VendorCard } from "@/components/public/VendorCard";
import { PageHero } from "@/components/public/ui";
import { VendorGrid } from "@/components/public/VendorTile";
import { areaFromSlug, areaPath, categoryFromSlug, categoryPath, listingPath, rupees } from "@/lib/public-urls";
import { summarizeRates } from "@/lib/rate-summary";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/seo";
import { AREA_META, CATEGORY_META } from "@/lib/taxonomy";
import { listLivePairs, listLiveVendors } from "@/repositories/vendor/public.repository";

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
  return {
    title: `${name} - रेट और फोन नंबर | ${SITE_NAME}`,
    description: `${name}: ${vendors.length} वेंडर, रेट और फोन नंबर के साथ। सीधे कॉल या WhatsApp करें।`,
    alternates: { canonical: path },
    // A page with no live vendor is thin: keep it out of search results.
    ...(vendors.length === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function ListingPage({ params }: { params: Promise<Params> }) {
  const found = resolve(await params);
  if (!found) notFound();
  const { area, category } = found;

  const vendors = await listLiveVendors({ area, category });
  const rates = summarizeRates(vendors);
  const areaName = AREA_META[area].hi;
  const categoryName = CATEGORY_META[category].hi;

  const faq = [
    ...(rates.length
      ? [
          {
            question: `${areaName} में ${categoryName} का रेट कितना है?`,
            answer: `${rates.map((r) => `${r.name}: ${rupees(r.min)}${r.max > r.min ? ` से ${rupees(r.max)}` : ""} ${r.unit}`).join("; ")}। यह रेट यहाँ जुड़े ${vendors.length} वेंडर के हिसाब से है। पक्का रेट वेंडर से फोन पर पूछ लें।`,
          },
        ]
      : []),
    ...(vendors.length
      ? [
          {
            question: `${areaName} में कितने ${categoryName} वेंडर मिलेंगे?`,
            answer: `अभी ${vendors.length} वेंडर जुड़े हैं। हर वेंडर के साथ फोन नंबर और WhatsApp दिया है।`,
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
      {faq.length > 0 && <JsonLd data={faqSchema(faq)} />}

      <PageHero
        crumbs={[{ label: "होम", href: "/" }, { label: categoryName, href: categoryPath(category) }, { label: areaName }]}
        icon={
          <span className="hidden size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-white sm:flex">
            <Icon className="size-8" />
          </span>
        }
        title={`${areaName} में ${categoryName}`}
        subtitle={
          vendors.length > 0
            ? `${areaName} और आसपास के ${vendors.length} ${categoryName} वेंडर। रेट देखें और सीधे कॉल या WhatsApp करें।`
            : `${areaName} में ${categoryName} के वेंडर जल्द जुड़ेंगे।`
        }
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        {rates.length > 0 && (
          <section className="rounded-2xl border bg-[#f4f5f7] p-5">
            <h2 className="mb-3 font-display text-lg font-bold text-ink">{areaName} में रेट का अंदाज़ा</h2>
            <ul className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
              {rates.map((rate) => (
                <li key={`${rate.name}-${rate.unit}`} className="flex justify-between gap-3 border-b border-[#e4e6eb] pb-2">
                  <span className="text-muted-foreground">{rate.name}</span>
                  <span className="font-semibold text-ink">
                    {rupees(rate.min)}
                    {rate.max > rate.min ? ` - ${rupees(rate.max)}` : ""} · {rate.unit}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {vendors.length > 0 ? (
          <section aria-label="वेंडर">
            <VendorGrid>
              {vendors.map((vendor) => (
                <VendorCard key={vendor.id} vendor={vendor} />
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

        {faq.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-extrabold text-ink">अक्सर पूछे जाने वाले सवाल</h2>
            {faq.map((item) => (
              <div key={item.question} className="rounded-2xl border bg-white p-4">
                <h3 className="font-semibold text-ink">{item.question}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.answer}</p>
              </div>
            ))}
          </section>
        )}

        <p className="text-sm text-muted-foreground">
          <Link href={areaPath(area)} className="text-primary underline">{areaName} के सभी वेंडर</Link>
        </p>
      </div>
    </main>
  );
}
