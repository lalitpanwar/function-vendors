import { VendorTile } from "@/components/public/VendorTile";
import { cloudinaryUrl } from "@/lib/cloudinary-image";
import { rupees } from "@/lib/public-urls";
import type { VendorCardData } from "@/repositories/vendor/public.repository";

/** Maps a database vendor row to the tile. */
export function VendorCard({ vendor }: { vendor: VendorCardData }) {
  const lowest = vendor.prices.length ? Math.min(...vendor.prices.map((p) => p.min)) : null;
  const foodValues = (vendor.details as Record<string, unknown> | null)?.foodType;
  const food = Array.isArray(foodValues)
    ? ([foodValues.includes("veg") && "veg", foodValues.includes("non_veg") && "nonveg"].filter(Boolean) as ("veg" | "nonveg")[])
    : [];
  return (
    <VendorTile
      vendor={{
        slug: vendor.slug,
        name: vendor.name,
        category: vendor.category,
        area: vendor.area,
        verified: vendor.verified,
        avatar: cloudinaryUrl(vendor.profilePhoto ?? vendor.photos[0], "avatar"),
        food,
        from: lowest != null ? rupees(lowest) : null,
      }}
    />
  );
}
