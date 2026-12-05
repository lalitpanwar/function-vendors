"use client";

import { BadgeCheck, MapPin, Star } from "lucide-react";

import { useT } from "@/components/i18n/LanguageProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn, getInitials } from "@/lib/utils";

/** What a customer would see on the public listing/profile once this goes live. */
export function PublicProfilePreview({ professional }) {
  const t = useT();
  const { user, address, professions, services, serviceAreas, averageRating, totalReviews, experience, bio } =
    professional;

  const primaryProfession = professions.find((p) => p.isPrimary)?.profession.name ?? professions[0]?.profession.name;
  const location = address ? [address.city?.name, address.state?.name].filter(Boolean).join(", ") : null;
  const isLive = professional.status === "ACTIVE";
  const fullAddress = address
    ? `${[address.addressLine1, address.addressLine2, address.landmark].filter(Boolean).join(", ")}, ${[
        address.locality?.name,
        address.city?.name,
        address.state?.name,
      ]
        .filter(Boolean)
        .join(", ")} - ${address.pincode}`
    : null;

  return (
    <div className="space-y-4">
      <div className="mx-auto max-w-md rounded-2xl bg-linear-to-b from-muted to-transparent p-6 text-center ring-1 ring-foreground/10">
        <Avatar className="mx-auto size-20 ring-4 ring-background">
          {user?.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.name} /> : null}
          <AvatarFallback className="text-lg">{getInitials(user?.name)}</AvatarFallback>
        </Avatar>

        <div className="mt-3 flex items-center justify-center gap-1.5">
          <h3 className="text-lg font-semibold">{user?.name || t("preview.unnamed")}</h3>
          <BadgeCheck
            className={cn("size-5", isLive ? "fill-foreground text-background" : "fill-muted text-muted-foreground")}
          />
        </div>

        <p className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted-foreground">
          <span>{primaryProfession || t("preview.noProfession")}</span>
          {location && (
            <>
              <span>·</span>
              <MapPin className="size-3.5" />
              <span>{location}</span>
            </>
          )}
        </p>

        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1 text-sm">
          <Star className={cn("size-4", totalReviews > 0 ? "fill-amber-400 text-amber-400" : "text-muted-foreground")} />
          <span className="text-muted-foreground">
            {totalReviews > 0
              ? t("preview.reviews", { rating: averageRating.toFixed(1), count: totalReviews })
              : t("preview.newNoReviews")}
          </span>
          {experience != null && (
            <span className="text-muted-foreground">· {t("preview.experience", { count: experience })}</span>
          )}
        </div>

        {bio && <p className="mt-4 text-sm text-muted-foreground">{bio}</p>}

        <div className="mt-5 space-y-3 border-t pt-4 text-left">
          <div>
            <p className="mb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t("preview.services")}
            </p>
            {services.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {services.map((s) => (
                  <Badge key={s.id} variant="secondary" className="font-normal">
                    {s.service.name}
                    {s.price != null ? ` — ₹${s.price}` : ""}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("preview.noServices")}</p>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t("preview.serves")}
            </p>
            {serviceAreas.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {serviceAreas.map((a) => (
                  <Badge key={a.id} variant="outline" className="font-normal">
                    {a.locality?.name ? `${a.locality.name}, ` : ""}
                    {a.city.name}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("preview.noAreas")}</p>
            )}
          </div>
        </div>
      </div>

      {fullAddress && (
        <p className="text-center text-xs text-muted-foreground">{t("preview.fullAddress", { address: fullAddress })}</p>
      )}
    </div>
  );
}
