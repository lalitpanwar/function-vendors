import Link from "next/link";
import { ChevronDown, MessageCircle } from "lucide-react";

import { CategoryCard } from "@/components/public/CategoryCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqSchema } from "@/lib/schema";
import { FeaturedVendors, type FeaturedVendor } from "@/components/public/FeaturedVendors";
import { HeroSearch } from "@/components/public/HeroSearch";
import { btn, SectionHeading } from "@/components/public/ui";
import { cloudinaryUrl } from "@/lib/cloudinary-image";
import { heroImage } from "@/lib/public-images";
import { areaPath, categoryPath, listingPath, rupees, whatsappLink } from "@/lib/public-urls";
import { SUPPORT_WHATSAPP } from "@/lib/site-config";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";
import { countLiveByArea, countLiveByCategory, listFeaturedVendors, listLivePairs } from "@/repositories/vendor/public.repository";

export const revalidate = 3600;

const FAQ = [
  { question: "यहाँ वेंडर के रेट कैसे पता चलेंगे?", answer: "हर वेंडर के पेज पर उसकी सर्विस और सामान के रेट लिखे होते हैं। पक्का रेट काम के हिसाब से तय होता है, इसलिए बुकिंग से पहले वेंडर से फोन पर पूछ लें।" },
  { question: "वेंडर से बात कैसे करें?", answer: "वेंडर के पेज पर कॉल या WhatsApp बटन दबाएँ। नंबर पॉपअप में दिखेगा, और कंप्यूटर पर QR स्कैन करके सीधे फोन में डायल कर सकते हैं।" },
  { question: "क्या इस्तेमाल के लिए पैसे लगते हैं?", answer: "नहीं। वेंडर खोजना, रेट देखना और संपर्क करना बिल्कुल मुफ़्त है। बीच में कोई कमीशन नहीं, आप सीधे वेंडर से बात करते हैं।" },
  { question: "मैं वेंडर हूँ, अपना बिज़नेस कैसे जोड़ूँ?", answer: "लिस्टिंग मुफ़्त है। WhatsApp पर हमें अपनी जानकारी भेजें, हमारी टीम जाँचकर आपका पेज बना देगी।" },
];

const liveCategories = CATEGORIES.filter((category) => category !== "OTHER");
const liveAreas = AREAS.filter((area) => area !== "OTHER");

export default async function HomePage() {
  const [byCategory, byArea, featured, pairs] = await Promise.all([countLiveByCategory(), countLiveByArea(), listFeaturedVendors(12), listLivePairs()]);

  const total = [...byCategory.values()].reduce((sum, n) => sum + n, 0);
  const popular = [...liveCategories].sort((a, b) => (byCategory.get(b) ?? 0) - (byCategory.get(a) ?? 0)).slice(0, 10);

  const combos = pairs
    .filter((pair) => pair.area !== "OTHER" && pair.category !== "OTHER")
    .sort((a, b) => (byCategory.get(b.category) ?? 0) - (byCategory.get(a.category) ?? 0) || (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0))
    .slice(0, 12);

  const featuredCards: FeaturedVendor[] = featured.map((vendor) => {
    const lowest = vendor.prices.length ? Math.min(...vendor.prices.map((p) => p.min)) : null;
    return {
      slug: vendor.slug,
      name: vendor.name,
      category: vendor.category,
      area: vendor.area,
      verified: vendor.verified,
      avatar: cloudinaryUrl(vendor.profilePhoto ?? vendor.photos[0], "avatar"),
      from: lowest != null ? rupees(lowest) : null,
    };
  });

  return (
    <main>
      <JsonLd data={faqSchema(FAQ)} />

      {/* Hero: the whole photo is blurred under a neutral dark wash; heading, search and chips sit straight on it.
          No overflow-hidden on the section itself: the search dropdowns must be able to spill below it. */}
      <section className="relative isolate bg-neutral-800 text-white">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heroImage} alt="" fetchPriority="high" className="absolute inset-0 size-full scale-110 object-cover object-[center_60%] blur-[3px]" />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="mx-auto flex min-h-[500px] max-w-4xl flex-col items-center justify-center gap-6 px-4 py-16 text-center sm:min-h-[560px]">
          <h1 className="font-display text-4xl leading-[1.2] font-extrabold tracking-tight text-balance text-white sm:text-6xl" style={{ textShadow: "0 2px 4px rgba(0,0,0,0.55), 0 4px 24px rgba(0,0,0,0.6)" }}>अपने फंक्शन के लिए सही वेंडर पाएँ</h1>
          <p className="max-w-2xl text-lg text-white sm:text-xl" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.6), 0 2px 12px rgba(0,0,0,0.5)" }}>मैरिज हॉल, टेंट, हलवाई, डीजे, फूल वाले और बहुत कुछ। रेट देखें, सीधे बात करें।</p>
          <div className="w-full">
            <HeroSearch />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {popular.slice(0, 5).map((category) => (
              <Link key={category} href={categoryPath(category)} className="rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-ink">
                {CATEGORY_META[category].hi}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="bg-white px-4 py-12">
        <div className="mx-auto max-w-6xl space-y-6">
          <SectionHeading title="कैसा वेंडर चाहिए?" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {liveCategories.map((category) => (
              <CategoryCard key={category} category={category} href={categoryPath(category)} count={byCategory.get(category) ?? 0} />
            ))}
          </div>
        </div>
      </section>

      {/* Areas and popular searches: plain link lists */}
      <section id="areas" className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">इलाके</h2>
            <ul className="divide-y border-y border-[#d9dde6]">
              {liveAreas.map((area) => (
                <li key={area}>
                  <Link href={areaPath(area)} className="flex items-baseline justify-between py-3 text-ink hover:text-primary">
                    <span className="font-medium">{AREA_META[area].hi}</span>
                    <span className="text-sm text-muted-foreground">{byArea.get(area) ?? 0} वेंडर</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {combos.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">लोकप्रिय खोज</h2>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {combos.map(({ area, category }) => (
                  <li key={`${area}-${category}`} className="border-b border-[#d9dde6]">
                    <Link href={listingPath(area, category)} className="block py-3 text-ink hover:text-primary">
                      {AREA_META[area].hi} में {CATEGORY_META[category].hi}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Featured vendors */}
      {featuredCards.length > 0 && (
        <section className="bg-white px-4 py-12">
          <div className="mx-auto max-w-6xl space-y-6">
            <SectionHeading title="खास वेंडर" />
            <FeaturedVendors vendors={featuredCards} />
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="px-4 py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          <SectionHeading title="अक्सर पूछे जाने वाले सवाल" />
          <div className="divide-y border-y border-[#d9dde6]">
            {FAQ.map((item) => (
              <details key={item.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-[#374151]">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Join banner */}
      <section className="px-4 py-14">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 rounded-lg bg-primary p-8 text-white sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="font-display text-2xl font-extrabold">आप वेंडर हैं? अपना बिज़नेस जोड़ें</p>
            <p className="text-white/85">अपने इलाके के लोगों तक पहुँचें। लिस्टिंग मुफ़्त है।</p>
          </div>
          {SUPPORT_WHATSAPP && (
            <a href={whatsappLink(SUPPORT_WHATSAPP, "Namaste, main apna vendor business list karwana chahta hu.")} className={`${btn.base} ${btn.light} h-12 shrink-0 px-7`}>
              <MessageCircle className="size-5" /> WhatsApp पर जुड़ें
            </a>
          )}
        </div>
      </section>
    </main>
  );
}
