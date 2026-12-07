"use client";

import Link from "next/link";
import { Menu } from "lucide-react";

import { CATEGORY_ICONS } from "@/components/public/category-icons";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { areaPath, categoryPath } from "@/lib/public-urls";
import { SITE_NAME } from "@/lib/seo";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";

const categories = CATEGORIES.filter((value) => value !== "OTHER");
const areas = AREAS.filter((value) => value !== "OTHER");

/** Phone / tablet menu: slides in from the right. Every link closes it. */
export function MobileMenu() {
  return (
    <Sheet>
      <SheetTrigger aria-label="मेन्यू खोलें" className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-accent md:hidden">
        <Menu className="size-6" />
      </SheetTrigger>
      {/* The sheet is portalled out of the page, so it needs the public palette and fonts again. */}
      <SheetContent side="right" className="public-site w-[85vw] max-w-sm gap-0 overflow-y-auto p-0">
        <div className="border-b px-5 py-4">
          <SheetTitle className="font-display text-xl font-extrabold text-ink">{SITE_NAME}</SheetTitle>
          <SheetDescription className="sr-only">साइट का मेन्यू</SheetDescription>
        </div>

        <div className="space-y-6 px-5 py-5">
          <SheetClose asChild>
            <Link href="/" className="block font-semibold text-ink">होम</Link>
          </SheetClose>

          <div>
            <p className="mb-2 text-xs font-semibold text-muted-foreground">इलाके</p>
            <ul className="flex flex-wrap gap-2">
              {areas.map((area) => (
                <li key={area}>
                  <SheetClose asChild>
                    <Link href={areaPath(area)} className="block rounded-full border px-3.5 py-1.5 text-sm font-medium text-ink">
                      {AREA_META[area].hi}
                    </Link>
                  </SheetClose>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-muted-foreground">कैटेगरी</p>
            <ul>
              {categories.map((category) => {
                const Icon = CATEGORY_ICONS[category];
                return (
                  <li key={category}>
                    <SheetClose asChild>
                      <Link href={categoryPath(category)} className="flex items-center gap-3 py-2.5 text-ink">
                        <Icon className="size-4 text-muted-foreground" />
                        {CATEGORY_META[category].hi}
                      </Link>
                    </SheetClose>
                  </li>
                );
              })}
            </ul>
          </div>

          <SheetClose asChild>
            <Link href="/vendor-join" className="block rounded-full bg-ink py-3 text-center font-semibold text-white">
              वेंडर बनें
            </Link>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
