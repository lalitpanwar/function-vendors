import Link from "next/link";
import { BadgeCheck, MapPin, MessageCircle, Phone } from "lucide-react";

import { AREA_META, CATEGORY_META } from "@/lib/taxonomy";
import { rupees, vendorPath, whatsappLink } from "@/lib/public-urls";
import { cloudinaryUrl } from "@/lib/cloudinary-image";
import type { VendorCardData } from "@/repositories/vendor/public.repository";

/** Up to 3 rate lines: "Bridal makeup ₹8,000 se · per function". */
function rateLines(prices: VendorCardData["prices"]) {
  return prices.slice(0, 3).map((price) => ({
    name: price.catalogItem.name,
    text: `${rupees(price.min)}${price.max && price.max > price.min ? ` - ${rupees(price.max)}` : ""} · ${price.unit}`,
  }));
}

export function VendorCard({ vendor }: { vendor: VendorCardData }) {
  const lines = rateLines(vendor.prices);
  const extra = vendor.prices.length - lines.length;
  const cover = cloudinaryUrl(vendor.photos[0], "card");
  const avatar = cloudinaryUrl(vendor.profilePhoto, "avatar");

  return (
    <article className="flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-4 shadow-xs">
      {cover && (
        <Link href={vendorPath(vendor.slug)} className="-mx-4 -mt-4 block aspect-[8/5] overflow-hidden bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt={vendor.name} loading="lazy" className="size-full object-cover" />
        </Link>
      )}
      <div className="flex items-start justify-between gap-2">
        {avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt="" loading="lazy" className="size-12 shrink-0 rounded-full border object-cover" />
        )}
        <div className="min-w-0">
          <h3 className="font-heading text-lg leading-tight font-semibold wrap-break-word">
            <Link href={vendorPath(vendor.slug)} className="hover:underline">
              {vendor.name}
            </Link>
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <span>{CATEGORY_META[vendor.category].hi}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" />
              {AREA_META[vendor.area].hi}
            </span>
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {vendor.plan === "FEATURED" && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">खास</span>}
          {vendor.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <BadgeCheck className="size-3.5" />
              Verified
            </span>
          )}
        </div>
      </div>

      {lines.length > 0 && (
        <ul className="space-y-1 text-sm">
          {lines.map((line) => (
            <li key={line.name} className="flex justify-between gap-3">
              <span className="text-muted-foreground">{line.name}</span>
              <span className="text-right font-medium">{line.text}</span>
            </li>
          ))}
          {extra > 0 && (
            <li>
              <Link href={vendorPath(vendor.slug)} className="text-xs text-muted-foreground hover:underline">
                +{extra} aur रेट देखें
              </Link>
            </li>
          )}
        </ul>
      )}

      <div className="mt-auto grid grid-cols-2 gap-2">
        <a href={`tel:+91${vendor.phone}`} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground">
          <Phone className="size-4" />
          कॉल करें
        </a>
        <a
          href={whatsappLink(vendor.whatsapp ?? vendor.phone, `Namaste, ${vendor.name} ke baare me jaankari chahiye.`)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-emerald-600/40 text-sm font-medium text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
        >
          <MessageCircle className="size-4" />
          WhatsApp
        </a>
      </div>
    </article>
  );
}
