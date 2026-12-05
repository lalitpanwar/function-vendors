import Link from "next/link";
import { ArrowRight, BadgeCheck, BriefcaseBusiness, MapPin, Star } from "lucide-react";

import { formatServiceArea } from "@/lib/format-service-area";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { formatRupees, getProfessionFor, getServicesFor, getStartingPrice } from "@/lib/profession-style";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";
import { NewBadge } from "@/components/shared/NewBadge";
import { isNewOnSite } from "@/lib/is-new";
import { PhotoAvatar } from "@/components/shared/PhotoAvatar";

/**
 * Green "Verified" pill — every professional the marketplace can show is
 * ACTIVE, i.e. checked by staff on a call. Green is the one place outside
 * buttons/logo where the marketplace uses color: it's the universal "safe"
 * signal people look for.
 */
/**
 * Small green verified tick on a round profile photo. Wrap the photo in a
 * `relative` element the same size as the photo and put this after it.
 *
 * Position and size are set HERE, as percentages of the photo, so the tick
 * looks the same on every photo size: its centre sits on the photo's rim at
 * the bottom-right (45 degrees = 85.36% across and down), and it is 20% of the
 * photo wide, never smaller than 14px or larger than 28px. Callers pass
 * nothing.
 * Every professional shown on the marketplace is call-verified.
 */
export function AvatarVerifiedTick({ className }) {
  return (
    <span
      title="Verified by Hathodi"
      className={cn(
        "absolute top-[85.36%] left-[85.36%] flex aspect-square w-[clamp(14px,20%,28px)] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white",
        className,
      )}
    >
      <BadgeCheck className="size-[70%]" strokeWidth={2.5} />
      <span className="sr-only">Verified</span>
    </span>
  );
}

export function VerifiedBadge({ className }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700",
        className,
      )}
    >
      <BadgeCheck className="size-3.5 fill-emerald-600 text-white" />
      Verified
    </span>
  );
}

export function RatingLabel({ professional, className }) {
  if (professional.totalReviews > 0) {
    return (
      <span className={cn("inline-flex items-center gap-1 font-semibold text-brown", className)}>
        <Star className="size-3.5 fill-amber-400 text-amber-400" />
        {Number(professional.averageRating).toFixed(1)}
        <span className="font-normal text-muted-foreground">
          ({professional.totalReviews} {professional.totalReviews === 1 ? "review" : "reviews"})
        </span>
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1 text-muted-foreground", className)}>
      <Star className="size-3.5" />
      New on Hathodi
    </span>
  );
}

function InfoRow({ icon: Icon, children }) {
  return (
    <li className="flex items-center gap-2 text-muted-foreground">
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{children}</span>
    </li>
  );
}

/**
 * One professional's card in the results grids. Mobile: compact, photo left,
 * everything the decision needs in a few lines. Desktop: the same content with
 * more air. The verified mark lives on the photo; the footer says what it costs
 * and gives one clear next step.
 */
export function ProfessionalCard({ professional, professionId }) {
  const profession = getProfessionFor(professional, professionId);
  const otherTrades = professional.professions.length - 1;
  const area = formatServiceArea(professional.serviceAreas);
  const startingPrice = getStartingPrice(getServicesFor(professional, professionId));
  const slug = buildProfessionalSlug({
    name: professional.user?.name,
    professionalCode: professional.professionalCode,
  });

  return (
    <Link
      // Lists show 10–20 of these at once; prefetching each profile (a full
      // dynamic render + DB queries) on scroll was dozens of server hits
      // per page view. Load on click instead.
      prefetch={false}
      href={ROUTES.marketplace.professionalProfile(slug)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-line bg-card shadow-sm shadow-brand/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-lg hover:shadow-black/5"
    >
      {/* Who */}
      <div className="flex items-center gap-3 p-3 sm:gap-4 sm:p-5">
        <span className="relative shrink-0">
          <PhotoAvatar
            src={professional.user?.avatarUrl}
            name={professional.user?.name}
            className="size-16 sm:size-20"
            initialsClassName="text-lg sm:text-xl"
          />
          <AvatarVerifiedTick />
        </span>

        <div className="min-w-0 flex-1 space-y-0.5">
          <h3 className="truncate font-display text-base leading-snug font-bold text-ink group-hover:underline sm:text-lg">
            {professional.user?.name || "Unnamed"}
          </h3>
          <div className="flex min-w-0 items-center gap-1.5">
            <p className="truncate text-sm font-medium text-brown">{profession?.name ?? "Professional"}</p>
            {otherTrades > 0 && (
              <span className="shrink-0 text-xs text-muted-foreground" title="Also works in other trades">
                +{otherTrades} {otherTrades === 1 ? "trade" : "trades"}
              </span>
            )}
            {isNewOnSite(professional) && <NewBadge />}
          </div>
          <p className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground sm:text-sm">
            <RatingLabel professional={professional} className="text-xs sm:text-sm" />
            {professional.experience != null && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex shrink-0 items-center gap-1">
                  <BriefcaseBusiness className="size-3.5" />
                  {professional.experience} yrs
                </span>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Where */}
      <p className="flex items-center gap-1.5 border-t px-3 py-2.5 text-xs text-muted-foreground sm:px-5 sm:text-sm">
        <MapPin className="size-3.5 shrink-0 sm:size-4" />
        <span className="truncate">{area}</span>
      </p>

      {/* Price + next step */}
      <div className="mt-auto flex items-center justify-between gap-3 border-t bg-secondary/50 px-3 py-2.5 sm:px-5 sm:py-3">
        <div className="min-w-0 leading-tight">
          {startingPrice != null ? (
            <>
              <p className="text-[11px] text-muted-foreground">Starts at</p>
              <p className="font-display text-base font-bold text-ink sm:text-lg">{formatRupees(startingPrice)}</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Price on call</p>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand underline-offset-4 group-hover:underline">
          View profile
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

/** Responsive grid wrapper for ProfessionalCard lists. */
export function ProfessionalGrid({ children }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">{children}</div>;
}
