import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react";

import { CATEGORY_ICONS } from "@/components/public/category-icons";
import { VegMark } from "@/components/public/VegMark";
import { AREA_META, CATEGORY_META } from "@/lib/taxonomy";
import type { Area, Category } from "@prisma/client";

export type VendorTileData = {
  slug: string;
  name: string;
  category: Category;
  area: Area;
  verified: boolean;
  /** Shown instead of the category name, e.g. "बैंक्वेट हॉल, लॉन". */
  kind?: string;
  /** Wide photo of the vendor's work (profile photo only if there is none). */
  cover: string | null;
  /** "₹8,000" - lowest rate, already formatted. */
  from: string | null;
  /** Food marks for catering vendors (veg / non-veg). */
  food?: ("veg" | "nonveg")[];
};

/** One vendor in a result grid: who, where, what it costs, one next step. Flat: border only, no shadow. */
export function VendorTile({ vendor, eager }: { vendor: VendorTileData; eager?: boolean }) {
  const Icon = CATEGORY_ICONS[vendor.category];
  return (
    <Link href={`/vendor/${vendor.slug}`} prefetch={false} className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-colors hover:border-primary">
      {/* A wide photo, not a circle: halls, bands and card samples are unreadable when cropped round. */}
      <div className="relative flex aspect-[8/5] items-center justify-center overflow-hidden bg-accent">
        {vendor.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vendor.cover} alt={vendor.name} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className="size-full object-cover" />
        ) : (
          <Icon strokeWidth={1.2} className="size-14 text-ink/30" />
        )}
        {vendor.verified && (
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <BadgeCheck className="size-3.5" /> जाँचा हुआ
          </span>
        )}
      </div>
      <div className="space-y-0.5 p-4 sm:px-5">
        <h3 className="line-clamp-2 font-display text-base leading-snug font-bold text-ink group-hover:text-primary sm:text-lg">{vendor.name}</h3>
        <p className="truncate text-sm font-medium text-[#374151]">{vendor.kind ?? CATEGORY_META[vendor.category].hi}</p>
      </div>
      <p className="flex items-center gap-1.5 border-t px-4 py-2.5 text-sm text-muted-foreground sm:px-5">
        <MapPin className="size-4 shrink-0" />
        <span className="truncate">{AREA_META[vendor.area].hi}</span>
        {vendor.food && vendor.food.length > 0 && (
          <span className="ml-auto flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#374151]">
            {vendor.food.map((kind) => (
              <span key={kind} className="flex items-center gap-1">
                <VegMark kind={kind} className="size-3.5" />
                {kind === "veg" ? "शाकाहारी" : "नॉन-वेज"}
              </span>
            ))}
          </span>
        )}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t bg-[#f7f7f7] px-4 py-3 sm:px-5">
        {vendor.from ? (
          <div className="leading-tight">
            <p className="text-[11px] text-muted-foreground">शुरुआती रेट</p>
            <p className="font-display text-lg font-bold text-ink">{vendor.from}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">रेट फोन पर</p>
        )}
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink group-hover:text-primary">
          प्रोफाइल देखें <ArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}

export function VendorGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
