import Link from "next/link";
import { Store } from "lucide-react";

import { INFO_PAGES } from "@/lib/info-pages";
import { areaPath, categoryPath } from "@/lib/public-urls";
import { ROUTES } from "@/lib/routes";
import { SITE_NAME } from "@/lib/seo";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";

const categories = CATEGORIES.filter((category) => category !== "OTHER");
const areas = AREAS.filter((area) => area !== "OTHER");

export function SiteFooter() {
  return (
    <footer className="bg-[#141414] text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-sm sm:grid-cols-2 lg:grid-cols-[1.3fr_2fr_1fr]">
        <div className="space-y-3">
          <p className="flex items-center gap-2 font-display text-xl font-extrabold">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-white">
              <Store className="size-4" />
            </span>
            {SITE_NAME}
          </p>
          <p className="max-w-xs text-white/70">घूकना, नंदग्राम, सिहानी और आसपास के शादी, सगाई, जागरण और हर फंक्शन के वेंडर, रेट और फोन नंबर के साथ।</p>
        </div>

        <div className="space-y-3">
          <p className="font-semibold">कैटेगरी</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-white/70">
            {categories.map((category) => (
              <li key={category}>
                <Link href={categoryPath(category)} className="hover:text-white hover:underline">
                  {CATEGORY_META[category].hi}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <p className="font-semibold">इलाके</p>
          <ul className="space-y-2 text-white/70">
            {areas.map((area) => (
              <li key={area}>
                <Link href={areaPath(area)} className="hover:text-white hover:underline">
                  {AREA_META[area].hi}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="space-y-3 border-t border-white/10 px-4 py-4 text-center text-xs text-white/70">
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          {INFO_PAGES.map((page) => (
            <li key={page.href}>
              <Link href={page.href} className="hover:text-white hover:underline">
                {page.label}
              </Link>
            </li>
          ))}
        </ul>
        <p>
        © {new Date().getFullYear()} {SITE_NAME} ·{" "}
        <Link href={ROUTES.auth.loginOffice} className="hover:underline">
          Staff login
        </Link>
        </p>
      </div>
    </footer>
  );
}
