import Link from "next/link";

import { CATEGORY_ICONS } from "@/components/public/category-icons";
import { SearchBox } from "@/components/public/SearchBox";
import { areaPath, categoryPath } from "@/lib/public-urls";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META, FUNCTION_META, FUNCTIONS } from "@/lib/taxonomy";
import { SITE_NAME } from "@/lib/seo";
import { countLiveByArea, countLiveByCategory } from "@/repositories/vendor/public.repository";

export const revalidate = 3600;

export default async function HomePage() {
  const [byCategory, byArea] = await Promise.all([countLiveByCategory(), countLiveByArea()]);

  return (
    <main>
      <section className="border-b bg-linear-to-b from-logo/10 to-background">
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:py-14">
          <div className="space-y-3 text-center">
            <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
              हर फंक्शन के वेंडर,
              <br className="sm:hidden" /> एक ही जगह
            </h1>
            <p className="mx-auto max-w-xl text-muted-foreground">
              घूकना, नंदग्राम, सिहानी और आसपास के मैरिज हॉल, टेंट, हलवाई, डीजे और बाकी वेंडर के रेट और फोन नंबर।
            </p>
          </div>
          <div className="mx-auto max-w-3xl">
            <SearchBox />
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {SITE_NAME} पर रेट सीधे वेंडर से मिलते हैं। बुकिंग से पहले एक बार फोन पर पक्का कर लें।
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-4 px-4 py-10">
        <h2 className="font-heading text-xl font-semibold">क्या चाहिए?</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {CATEGORIES.filter((category) => category !== "OTHER").map((category) => {
            const Icon = CATEGORY_ICONS[category];
            const count = byCategory.get(category) ?? 0;
            return (
              <Link key={category} href={categoryPath(category)} className="group flex items-center gap-3 rounded-xl border bg-card p-3 transition-colors hover:border-logo hover:bg-logo/5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-logo/10 text-logo">
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm leading-tight font-medium">{CATEGORY_META[category].hi}</span>
                  <span className="block text-xs text-muted-foreground">{count > 0 ? `${count} वेंडर` : "जल्द आ रहे हैं"}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-4 px-4 pb-10">
        <h2 className="font-heading text-xl font-semibold">अपना इलाका चुनें</h2>
        <div className="flex flex-wrap gap-2">
          {AREAS.filter((area) => area !== "OTHER").map((area) => (
            <Link key={area} href={areaPath(area)} className="rounded-full border bg-card px-4 py-2 text-sm font-medium hover:border-logo hover:bg-logo/5">
              {AREA_META[area].hi}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">{byArea.get(area) ?? 0}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-3 px-4 pb-4">
        <h2 className="font-heading text-xl font-semibold">किस फंक्शन के लिए?</h2>
        <p className="text-sm text-muted-foreground">
          {FUNCTIONS.map((fn) => FUNCTION_META[fn].hi).join(" · ")} — हर फंक्शन के लिए वेंडर इन्हीं कैटेगरी में मिलेंगे।
        </p>
      </section>
    </main>
  );
}
