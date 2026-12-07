import Image from "next/image";
import type { Metadata } from "next";
import { buildMetadata, SITE_NAME } from "@/lib/seo";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, MapPin } from "lucide-react";

import { CATEGORY_ICONS } from "@/components/public/category-icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqSchema, siteSchema } from "@/lib/schema";
import { heroImage } from "@/lib/public-images";
import { HeroSearch } from "@/components/public/HeroSearch";
import { btn } from "@/components/public/ui";
import { VendorCard } from "@/components/public/VendorCard";
import { VendorGrid } from "@/components/public/VendorTile";
import { areaPath, categoryPath } from "@/lib/public-urls";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";
import type { Category } from "@prisma/client";
import { countLiveByCategory, listFeaturedVendors } from "@/repositories/vendor/public.repository";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: `${SITE_NAME} - गाज़ियाबाद के शादी और फंक्शन वेंडर, रेट के साथ`,
  description: "घूकना, नंदग्राम, सिहानी (गाज़ियाबाद) में मैरिज हॉल, टेंट, हलवाई, डीजे और डेकोरेटर। रेट और फोटो देखें, सीधे कॉल करें।",
  path: "/",
});

const FAQ = [
  { question: "यहाँ वेंडर के रेट कैसे पता चलेंगे?", answer: "हर वेंडर के पेज पर उसकी सर्विस और सामान के रेट लिखे होते हैं। अंतिम रेट काम के हिसाब से तय होता है, इसलिए बुकिंग से पहले वेंडर से फोन पर पूछ लें।" },
  { question: "वेंडर से बात कैसे करें?", answer: "वेंडर के पेज पर कॉल बटन दबाएँ। नंबर पॉपअप में दिखेगा, और कंप्यूटर पर QR स्कैन करके सीधे फोन में डायल कर सकते हैं।" },
  { question: "क्या इस्तेमाल के लिए पैसे लगते हैं?", answer: "नहीं। वेंडर खोजना, रेट देखना और संपर्क करना बिल्कुल मुफ़्त है। बीच में कोई कमीशन नहीं, आप सीधे वेंडर से बात करते हैं।" },
  { question: "मैं वेंडर हूँ, अपना बिज़नेस कैसे जोड़ूँ?", answer: "लिस्टिंग मुफ़्त है। WhatsApp पर हमें अपनी जानकारी भेजें, हमारी टीम जाँचकर आपका पेज बना देगी।" },
];

const liveCategories = CATEGORIES.filter((category) => category !== "OTHER");
const liveAreas = AREAS.filter((area) => area !== "OTHER");

/** The six most asked-for kinds get a big card; `wide` ones span two columns. The rest are pills below. */
const MAIN: { category: Category; text: string; wide?: boolean }[] = [
  { category: "MARRIAGE_HALL", text: "हॉल और लॉन, कितने लोग आ सकते हैं और रेट के साथ।" },
  { category: "TENT_HOUSE", text: "टेंट, कुर्सी, गद्दे, स्टेज और पूरा सामान।" },
  { category: "HALWAI", text: "शादी, सगाई और भंडारे के लिए प्लेट के हिसाब से खाना।", wide: true },
  { category: "DJ_BAND_DHOL", text: "डीजे, बैंड बाजा और ढोल, घुड़चढ़ी से विदाई तक।", wide: true },
  { category: "LIGHT_DECORATION", text: "घर, गेट और पंडाल की सजावट।" },
  { category: "PHOTOGRAPHER", text: "फोटो, वीडियो और एल्बम।" },
];

const otherCategories = liveCategories.filter((category) => !MAIN.some((m) => m.category === category));

const heading = "font-display text-2xl font-extrabold tracking-tight text-ink sm:text-4xl";

export default async function HomePage() {
  const [byCategory, featured] = await Promise.all([countLiveByCategory(), listFeaturedVendors(6)]);

  return (
    <main className="bg-white">
      <JsonLd data={siteSchema()} />
      <JsonLd data={faqSchema(FAQ)} />

      {/* Hero: lightly blurred photo under a neutral dark wash; the search panel hangs over its lower edge. */}
      <section className="relative isolate overflow-hidden bg-neutral-800 px-4 pt-16 pb-28 text-center text-white sm:pt-24 sm:pb-32">
        <div className="absolute inset-0 -z-10">
          {/* Resized per screen; low quality is invisible under the blur and dark wash. */}
          <Image src={heroImage} alt="" fill sizes="100vw" quality={40} loading="eager" fetchPriority="high" className="scale-110 object-cover object-[center_60%] blur-[3px]" />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <h1 className="mx-auto max-w-2xl font-display text-4xl leading-[1.25] font-extrabold tracking-tight text-balance text-white sm:text-6xl sm:leading-[1.2]" style={{ textShadow: "0 2px 4px rgba(0,0,0,0.55), 0 4px 24px rgba(0,0,0,0.6)" }}>
          अपने फंक्शन के लिए सही वेंडर पाएँ
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-white sm:text-lg" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.6), 0 2px 12px rgba(0,0,0,0.5)" }}>
          घूकना, नंदग्राम, सिहानी और आसपास। रेट देखें और सीधे वेंडर से बात करें।
        </p>
      </section>

      <div id="areas" className="relative z-10 -mt-14 scroll-mt-24 px-4">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-3 shadow-[0_12px_40px_rgba(20,20,20,0.08)] sm:p-6">
          <div className="mb-3 flex items-center gap-2 overflow-x-auto border-b pb-3 sm:mb-5 sm:pb-5">
            <span className="shrink-0 pr-1 text-sm font-bold text-ink">इलाके</span>
            {liveAreas.map((area) => (
              <Link key={area} href={areaPath(area)} className="flex shrink-0 items-center gap-1.5 rounded-full border bg-[#fafafa] px-3.5 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary">
                <MapPin className="size-3.5 text-muted-foreground" />
                {AREA_META[area].hi}
              </Link>
            ))}
          </div>
          <HeroSearch />
        </div>
      </div>

      {/* Categories */}
      <section id="categories" className="scroll-mt-20 px-4 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className={`${heading} text-center`}>
            कैसा वेंडर चाहिए?
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {MAIN.map(({ category, text, wide }) => {
              const Icon = CATEGORY_ICONS[category];
              const count = byCategory.get(category) ?? 0;
              return (
                <li key={category} className={wide ? "col-span-2" : ""}>
                  <Link
                    href={categoryPath(category)}
                    className={`flex h-full flex-col gap-4 rounded-3xl border bg-white p-4 transition-colors hover:border-primary sm:p-7 ${wide ? "sm:flex-row sm:items-center sm:gap-7" : ""}`}
                  >
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-ink sm:size-20">
                      <Icon strokeWidth={1.4} className="size-7 sm:size-10" />
                    </span>
                    <span className="flex flex-1 flex-col gap-1.5">
                      <span className="font-display text-base font-bold text-ink sm:text-lg">{CATEGORY_META[category].hi}</span>
                      <span className="text-sm text-muted-foreground">{text}</span>
                      <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-bold text-ink">
                        {count > 0 ? `${count} वेंडर देखें` : "जल्द आ रहे हैं"} <ArrowUpRight className="size-4" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {otherCategories.map((category) => (
              <li key={category}>
                <Link href={categoryPath(category)} className="block rounded-full border px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary">
                  {CATEGORY_META[category].hi}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured vendors */}
      {featured.length > 0 && (
        <section className="bg-[#e9ecf2] px-4 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl space-y-8">
            <h2 className={`${heading} text-center`}>
              खास वेंडर
            </h2>
            <VendorGrid>
              {featured.map((vendor) => (
                <VendorCard key={vendor.id} vendor={vendor} />
              ))}
            </VendorGrid>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="px-4 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl space-y-3">
          <h2 className={`${heading} pb-5 text-center`}>
            अक्सर पूछे जाने वाले सवाल
          </h2>
          {FAQ.map((item) => (
            <details key={item.question} className="group rounded-2xl border bg-white px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {item.question}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f4f4f5] group-open:bg-ink group-open:text-white">
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                </span>
              </summary>
              <p className="mt-3 border-t pt-3 text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Join banner */}
      <section className="px-4 pb-14 sm:pb-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl bg-accent p-7 sm:flex-row sm:items-center sm:p-12">
          <div className="space-y-2">
            <h2 className={heading}>
              आप वेंडर हैं?
            </h2>
            <p className="text-muted-foreground">अपना बिज़नेस जोड़ें और अपने इलाके के ग्राहकों तक पहुँचें। लिस्टिंग मुफ़्त है।</p>
          </div>
          <Link href="/vendor-join" className={`${btn.base} ${btn.primary} h-12 shrink-0 px-7`}>
            अपना बिज़नेस जोड़ें <ArrowUpRight className="size-5" />
          </Link>
        </div>
      </section>
    </main>
  );
}
