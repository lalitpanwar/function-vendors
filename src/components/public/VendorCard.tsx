import { VendorTile } from "@/components/public/VendorTile";
import { cloudinaryUrl } from "@/lib/cloudinary-image";
import { getCategoryFields } from "@/lib/vendor-fields";
import { rupees } from "@/lib/public-urls";
import type { VendorCardData } from "@/repositories/vendor/public.repository";

/** Maps a database vendor row to the tile. */
/** `eager`: for the cards visible without scrolling. */
export function VendorCard({ vendor, eager }: { vendor: VendorCardData; eager?: boolean }) {
  const lowest = vendor.prices.length ? Math.min(...vendor.prices.map((p) => p.min)) : null;
  const foodValues = (vendor.details as Record<string, unknown> | null)?.foodType;
  const food = Array.isArray(foodValues)
    ? ([foodValues.includes("veg") && "veg", foodValues.includes("non_veg") && "nonveg"].filter(Boolean) as ("veg" | "nonveg")[])
    : [];
  const venue = (vendor.details as Record<string, unknown> | null)?.venueType;
  const venueField = getCategoryFields(vendor.category).find((field) => field.key === "venueType");
  const kind =
    venueField?.type === "multi" && Array.isArray(venue)
      ? venueField.options.filter((option) => venue.includes(option.value)).map((option) => option.hi).join(", ")
      : "";
  return (
    <VendorTile
      eager={eager}
      vendor={{
        slug: vendor.slug,
        name: vendor.name,
        category: vendor.category,
        kind: kind || undefined,
        area: vendor.area,
        verified: vendor.verified,
        cover: cloudinaryUrl(vendor.photos[0] ?? vendor.profilePhoto, "card"),
        food,
        from: lowest != null ? rupees(lowest) : null,
      }}
    />
  );
}
