import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/JsonLd";
import { VendorCard } from "@/components/public/VendorCard";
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

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <JsonLd
        data={breadcrumbSchema([
          { name: "होम", path: "/" },
          { name: categoryName, path: categoryPath(category) },
          { name: `${areaName} में ${categoryName}`, path: listingPath(area, category) },
        ])}
      />
      {faq.length > 0 && <JsonLd data={faqSchema(faq)} />}

      <nav aria-label="breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">होम</Link> / <Link href={categoryPath(category)} className="hover:underline">{categoryName}</Link> / {areaName}
      </nav>

      <header className="space-y-2">
        <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
          {areaName} में {categoryName}
        </h1>
        <p className="text-muted-foreground">
          {vendors.length > 0
            ? `${areaName} और आसपास के ${vendors.length} ${categoryName} वेंडर। रेट देखें और सीधे कॉल या WhatsApp करें।`
            : `${areaName} में ${categoryName} के वेंडर जल्द जुड़ेंगे।`}
        </p>
      </header>

      {rates.length > 0 && (
        <section className="rounded-2xl border bg-muted/30 p-4">
          <h2 className="mb-2 text-sm font-semibold">{areaName} में रेट का अंदाज़ा</h2>
          <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
            {rates.map((rate) => (
              <li key={`${rate.name}-${rate.unit}`} className="flex justify-between gap-3">
                <span className="text-muted-foreground">{rate.name}</span>
                <span className="font-medium">
                  {rupees(rate.min)}
                  {rate.max > rate.min ? ` - ${rupees(rate.max)}` : ""} · {rate.unit}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {vendors.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2" aria-label="वेंडर">
          {vendors.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </section>
      ) : (
        <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
          अभी इस इलाके में कोई वेंडर नहीं जुड़ा।{" "}
          <Link href={categoryPath(category)} className="underline">
            दूसरे इलाके देखें
          </Link>
        </p>
      )}

      {faq.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-heading text-lg font-semibold">अक्सर पूछे जाने वाले सवाल</h2>
          {faq.map((item) => (
            <div key={item.question} className="rounded-xl border p-4">
              <h3 className="font-medium">{item.question}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{item.answer}</p>
            </div>
          ))}
        </section>
      )}

      <p className="text-sm text-muted-foreground">
        <Link href={areaPath(area)} className="underline">{areaName} के सभी वेंडर</Link>
      </p>
    </main>
  );
}
