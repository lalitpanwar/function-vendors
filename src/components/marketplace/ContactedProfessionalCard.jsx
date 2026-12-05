import Link from "next/link";
import { ArrowRight, CalendarCheck, MapPin, Star } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AvatarVerifiedTick } from "@/components/marketplace/ProfessionalCard";
import { brandButton } from "@/components/marketplace/brand-button";
import { formatServiceArea } from "@/lib/format-service-area";
import { getPrimaryProfession } from "@/lib/profession-style";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { getInitials } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";

/**
 * One professional in /my-contacts's grid — who was contacted, where, and
 * when — with a "Rate" shortcut that opens the review dialog on their
 * profile (`?rate=1`).
 */
export function ContactedProfessionalCard({ professional, contactedOn }) {
  const slug = buildProfessionalSlug({
    name: professional.user?.name,
    professionalCode: professional.professionalCode,
  });
  const profileHref = ROUTES.marketplace.professionalProfile(slug);
  const area = formatServiceArea(professional.serviceAreas);
  const profession = getPrimaryProfession(professional);

  return (
    <div className="flex flex-col rounded-2xl border bg-card transition-all duration-200 hover:border-foreground/20 hover:shadow-lg hover:shadow-black/5">
      <Link href={profileHref} prefetch={false} className="group block flex-1 p-5">
        <div className="flex items-start gap-3.5">
          {/* The verified mark sits on the photo, the same as everywhere else. */}
          <span className="relative shrink-0">
            <Avatar className="size-14">
              {professional.user?.avatarUrl ? (
                <AvatarImage src={professional.user.avatarUrl} alt={professional.user.name} />
              ) : null}
              <AvatarFallback className="bg-secondary font-bold text-foreground">
                {getInitials(professional.user?.name)}
              </AvatarFallback>
            </Avatar>
            <AvatarVerifiedTick />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="truncate font-display font-bold text-ink group-hover:underline">
              {professional.user?.name || "Unnamed"}
            </h3>
            <p className="truncate text-sm text-muted-foreground">{profession?.name ?? "Professional"}</p>
          </div>
        </div>

        <div className="mt-4 space-y-1.5 border-t pt-3 text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5 truncate">
            <MapPin className="size-3.5 shrink-0" />
            {area}
          </p>
          <p className="flex items-center gap-1.5">
            <CalendarCheck className="size-3.5 shrink-0" />
            Contacted on {contactedOn}
          </p>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-2 border-t bg-secondary/50 px-5 py-3">
        <Link
          href={`${profileHref}?rate=1#reviews`}
          prefetch={false}
          className={brandButton({ variant: "outline", size: "sm" })}
        >
          <Star className="size-4 text-amber-500" />
          Rate
        </Link>
        <Link
          href={profileHref}
          prefetch={false}
          className="inline-flex items-center gap-1 text-sm font-semibold text-foreground hover:underline"
        >
          View profile
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
