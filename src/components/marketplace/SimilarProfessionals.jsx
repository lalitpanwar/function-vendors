import Link from "next/link";
import { BriefcaseBusiness, MapPin, Star } from "lucide-react";

import { AvatarVerifiedTick } from "@/components/marketplace/ProfessionalCard";
import { formatServiceArea } from "@/lib/format-service-area";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { getPrimaryProfession } from "@/lib/profession-style";
import { ROUTES } from "@/lib/routes";
import { NewBadge } from "@/components/shared/NewBadge";
import { isNewOnSite } from "@/lib/is-new";
import { PhotoAvatar } from "@/components/shared/PhotoAvatar";

/** Small card: photo, name, verified, trade + experience, area. */
function SimilarCard({ professional }) {
  const slug = buildProfessionalSlug({
    name: professional.user?.name,
    professionalCode: professional.professionalCode,
  });
  const profession = getPrimaryProfession(professional);

  return (
    <Link
      // Lists show 10–20 of these at once; prefetching each profile (a full
      // dynamic render + DB queries) on scroll was dozens of server hits
      // per page view. Load on click instead.
      prefetch={false}
      href={ROUTES.marketplace.professionalProfile(slug)}
      className="group flex items-center gap-3 rounded-2xl border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md"
    >
      <span className="relative shrink-0">
        <span className="relative shrink-0">
          <PhotoAvatar
            src={professional.user?.avatarUrl}
            name={professional.user?.name}
            className="size-16"
            initialsClassName="text-lg"
          />
          <AvatarVerifiedTick />
        </span>
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center gap-1.5">
          <p className="truncate font-display text-sm font-bold text-ink group-hover:underline">
            {professional.user?.name || "Unnamed"}
          </p>
          {professional.totalReviews > 0 && (
            <span className="ml-auto inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-ink">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {Number(professional.averageRating).toFixed(1)}
            </span>
          )}
        </div>
        <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <BriefcaseBusiness className="size-3.5 shrink-0" />
          <span className="truncate">
            {profession?.name ?? "Professional"}
            {professional.experience != null ? ` · ${professional.experience} yrs exp` : ""}
          </span>
          {isNewOnSite(professional) && <NewBadge />}
        </p>
        <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          {formatServiceArea(professional.serviceAreas)}
        </p>
      </div>
    </Link>
  );
}

/**
 * Compact professional cards in a grid — "Similar professionals" (same trade
 * in the same city), "Recently viewed", etc. Renders nothing when empty.
 * Pass `title` to override the default "More <trade>s in <city>" heading,
 * and `action` for something on the right of the heading.
 */
export function SimilarProfessionals({ professionals, professionName, cityName, title, action }) {
  if (!professionals || professionals.length === 0) return null;

  const trade = professionName ? `${professionName.toLowerCase()}s` : "professionals";
  const heading = title ?? (cityName ? `More ${trade} in ${cityName}` : `More ${trade}`);

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-ink sm:text-xl">{heading}</h2>
        {action}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {professionals.map((professional) => (
          <SimilarCard key={professional.id} professional={professional} />
        ))}
      </div>
    </section>
  );
}
