import Link from "next/link";

import { ROUTES } from "@/lib/routes";
import { SITE_NAME } from "@/lib/seo";
import { AREA_META, AREAS, CATEGORY_META } from "@/lib/taxonomy";
import { areaPath, categoryPath } from "@/lib/public-urls";

const topCategories = ["MARRIAGE_HALL", "TENT_HOUSE", "HALWAI", "DJ_BAND_DHOL", "PHOTOGRAPHER", "PHOOL_WALA"] as const;

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t bg-muted/30">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 text-sm sm:grid-cols-3">
        <div className="space-y-2">
          <p className="font-heading text-base font-semibold">{SITE_NAME}</p>
          <p className="text-muted-foreground">घूकना, नंदग्राम, सिहानी और आसपास के शादी, सगाई, जागरण और हर फंक्शन के वेंडर, रेट और फोन नंबर के साथ।</p>
        </div>
        <div className="space-y-2">
          <p className="font-medium">कैटेगरी</p>
          <ul className="space-y-1 text-muted-foreground">
            {topCategories.map((category) => (
              <li key={category}>
                <Link href={categoryPath(category)} className="hover:text-foreground hover:underline">
                  {CATEGORY_META[category].hi}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-medium">इलाके</p>
          <ul className="space-y-1 text-muted-foreground">
            {AREAS.filter((area) => area !== "OTHER").map((area) => (
              <li key={area}>
                <Link href={areaPath(area)} className="hover:text-foreground hover:underline">
                  {AREA_META[area].hi}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t py-3 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {SITE_NAME} ·{" "}
        <Link href={ROUTES.auth.loginOffice} className="hover:underline">
          Staff login
        </Link>
      </div>
    </footer>
  );
}
