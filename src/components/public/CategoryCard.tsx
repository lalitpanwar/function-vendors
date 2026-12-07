import Link from "next/link";

import { categoryImage } from "@/lib/public-images";
import { CATEGORY_META, VENUE_WORDS } from "@/lib/taxonomy";
import type { Category } from "@prisma/client";

/**
 * Category link. With a photo: photo on top, name and count below. Without one: a plain text row
 * (no placeholder icon tile), so the page does not look like a template while photos are missing.
 */
export function CategoryCard({ category, href, count }: { category: Category; href: string; count: number }) {
  const image = categoryImage(category);
  const name = CATEGORY_META[category].hi;
  const countText = count > 0 ? `${count} वेंडर` : "जल्द";

  if (!image) {
    return (
      <Link href={href} className="flex items-center justify-between gap-2 rounded-2xl border bg-[#f7f7f7] px-4 py-3 transition-colors hover:border-primary hover:text-primary">
        <span className="font-semibold text-ink">
          {name}
          {category === "MARRIAGE_HALL" && <span className="block text-xs font-normal text-muted-foreground">{VENUE_WORDS}</span>}
        </span>
        <span className="shrink-0 rounded-full border border-[#d5d9e0] bg-white px-2.5 py-0.5 text-xs font-medium text-[#374151]">{countText}</span>
      </Link>
    );
  }

  return (
    <Link href={href} className="group block overflow-hidden rounded-2xl border bg-white transition-colors hover:border-primary">
      <div className="aspect-[3/2] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={name} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
      </div>
      <div className="flex items-center justify-between gap-2 px-3.5 py-3">
        <span className="font-semibold text-ink">
          {name}
          {category === "MARRIAGE_HALL" && <span className="block text-xs font-normal text-muted-foreground">{VENUE_WORDS}</span>}
        </span>
        <span className="shrink-0 rounded-full border border-[#d5d9e0] bg-white px-2.5 py-0.5 text-xs font-medium text-[#374151]">{countText}</span>
      </div>
    </Link>
  );
}
