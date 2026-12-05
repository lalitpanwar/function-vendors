"use client";

import { useMemo, useState } from "react";

import { VendorGrid, VendorTile, type VendorTileData } from "@/components/public/VendorTile";
import { cn } from "@/lib/utils";
import { CATEGORY_META } from "@/lib/taxonomy";
import type { Category } from "@prisma/client";

export type FeaturedVendor = VendorTileData;

/** Vendor grid with category chips on top: pick a chip and the cards filter. */
export function FeaturedVendors({ vendors }: { vendors: FeaturedVendor[] }) {
  const [active, setActive] = useState<Category | "ALL">("ALL");
  const chips = useMemo(() => [...new Set(vendors.map((v) => v.category))], [vendors]);
  const shown = active === "ALL" ? vendors : vendors.filter((v) => v.category === active);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(["ALL", ...chips] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setActive(value)}
            aria-pressed={active === value}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              active === value ? "border-primary bg-primary text-white" : "bg-white text-[#374151] hover:border-primary hover:text-primary",
            )}
          >
            {value === "ALL" ? "सब" : CATEGORY_META[value].hi}
          </button>
        ))}
      </div>
      <VendorGrid>
        {shown.map((vendor) => (
          <VendorTile key={vendor.slug} vendor={vendor} />
        ))}
      </VendorGrid>
    </div>
  );
}
