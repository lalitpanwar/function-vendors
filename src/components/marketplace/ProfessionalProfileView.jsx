import Link from "next/link";
import {
  BadgeCheck,
  BriefcaseBusiness,
  CalendarCheck,
  Images,
  IndianRupee,
  MapPin,
  Share2,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import {
  ContactRevealBar,
  ContactRevealInline,
  ContactRevealProvider,
  ContactRevealSidebar,
} from "@/components/marketplace/ContactReveal";
import { ProfessionalGallery } from "@/components/gallery/ProfessionalGallery";
import { AvatarVerifiedTick, RatingLabel } from "@/components/marketplace/ProfessionalCard";
import { QrButton } from "@/components/shared/QrCode/QrButton";
import { formatServiceArea } from "@/lib/format-service-area";
import { ROUTES } from "@/lib/routes";
import { formatRupees, getPrimaryProfession, getStartingPrice } from "@/lib/profession-style";
import { NewBadge } from "@/components/shared/NewBadge";
import { isNewOnSite } from "@/lib/is-new";
import { PhotoAvatar } from "@/components/shared/PhotoAvatar";

/** A titled card on the profile: icon + heading, a divider, then its content. */
function Section({ title, icon: Icon, count, children }) {
  return (
    <section className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3 border-b pb-3">
        <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-ink">
          {Icon && (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <Icon className="size-4" />
            </span>
          )}
          {title}
        </h2>
        {count != null && <span className="text-xs font-medium text-muted-foreground">{count}</span>}
      </header>
      {children}
    </section>
  );
}

function Fact({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-secondary/70 px-2.5 py-2 sm:gap-3 sm:px-3 sm:py-2.5">
      <Icon className="size-4 shrink-0 text-muted-foreground sm:size-5" />
      <div className="min-w-0 leading-tight">
        <p className="truncate font-display text-sm font-bold text-ink">{value}</p>
        <p className="truncate text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function verificationLine(professional) {
  if (professional.verificationCallType === "VIDEO") return "Identity checked on a video call";
  if (professional.verificationCallType === "AUDIO") return "Name & address confirmed on call";
  return "Profile checked by our team";
}

/**
 * A professional's public profile — everything a customer sees before
 * contacting them. `shareUrl` is the absolute canonical URL (for the
 * WhatsApp share link); `reviews` is the rendered ratings & reviews section;
 * `children` renders full-width below the profile and contact card (e.g.
 * similar professionals).
 */
export function ProfessionalProfileView({ professional, shareUrl, reviews, children }) {
  const profession = getPrimaryProfession(professional);
  const area = formatServiceArea(professional.serviceAreas);
  const startingPrice = getStartingPrice(professional.services);
  const verifiedOn = professional.verifiedAt
    ? new Date(professional.verifiedAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : null;
  const name = professional.user?.name || "Unnamed";
  const tradeCity = professional.serviceAreas[0]?.city ?? null;
  const shareText = `${name}, verified ${profession?.name?.toLowerCase() ?? "professional"} on Hathodi: ${shareUrl}`;

  // QR + Share: top-right of the card on phones/tablets, in the header row on desktop.
  const shareActions = (
    <>
      <QrButton
        value={shareUrl}
        title={name}
        description="Open this profile on your phone by scanning the code."
        className="max-lg:size-9"
      />
      <a
        href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="inline-flex size-9 shrink-0 items-center justify-center gap-1.5 rounded-full border bg-card text-sm font-medium text-foreground transition-colors hover:bg-secondary max-lg:size-9 lg:size-auto lg:px-3 lg:py-1.5"
      >
        <Share2 className="size-4" />
        <span className="hidden lg:inline">Share</span>
      </a>
    </>
  );

  return (
    <ContactRevealProvider
      professionalId={professional.id}
      professionalName={professional.user?.name}
      startingPrice={startingPrice != null ? formatRupees(startingPrice) : null}
    >
      <div className="space-y-8 pb-20 lg:pb-0">
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-6">
            {/* Identity — compact on phones so the name, price and Call are above the fold */}
            <div className="relative rounded-2xl border bg-card p-4 sm:p-6">
              <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-start sm:gap-5 sm:text-left">
                <span className="relative shrink-0">
                  <PhotoAvatar
                    src={professional.user?.avatarUrl}
                    name={professional.user?.name}
                    className="size-32 ring-4 ring-brand-line sm:size-44"
                    initialsClassName="text-2xl sm:text-5xl"
                    pixels={512}
                    priority
                  />
                  {/* The verified mark: on the photo, the same everywhere. */}
                  <AvatarVerifiedTick />
                </span>

                <div className="flex w-full min-w-0 flex-1 flex-col items-center space-y-1 sm:w-auto sm:items-start sm:space-y-2">
                  {/* Long names: up to two lines, broken between words (or inside one very long word), never under other UI. */}
                  <h1
                    title={name}
                    className="line-clamp-2 font-display text-xl leading-snug font-extrabold tracking-tight [overflow-wrap:anywhere] text-ink sm:text-3xl sm:leading-tight"
                  >
                    {name}
                  </h1>
                  <div className="flex min-w-0 flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                    <p className="text-sm font-medium text-brown sm:text-base">
                      {professional.professions.length === 0
                        ? "Professional"
                        : professional.professions.map(({ profession: trade }, index) => (
                            <span key={trade.id}>
                              {index > 0 && " · "}
                              {/* Each trade links to its own listing in this city (internal linking, and a way on for the customer). */}
                              <Link
                                href={
                                  tradeCity
                                    ? ROUTES.marketplace.professionCity(trade.slug, tradeCity.slug)
                                    : ROUTES.marketplace.professionPillar(trade.slug)
                                }
                                title={`More ${trade.name.toLowerCase()}s${tradeCity ? ` in ${tradeCity.name}` : ""}`}
                                className="hover:text-brand hover:underline"
                              >
                                {trade.name}
                              </Link>
                            </span>
                          ))}
                    </p>
                    {isNewOnSite(professional) && <NewBadge />}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm sm:justify-start">
                    <RatingLabel professional={professional} />
                    <span className="inline-flex min-w-0 items-start gap-1 text-muted-foreground">
                      <MapPin className="mt-0.5 size-4 shrink-0" />
                      {area}
                    </span>
                  </div>
                </div>

                {/* Desktop: QR + Share sit in the header row. Phones: pinned to the top-right corner of the card. */}
                <div className="absolute top-2 right-2 flex items-center gap-2 lg:static lg:flex lg:shrink-0">
                  {shareActions}
                </div>
              </div>

              {/* Phones/tablets: Call sits right under the header. When it scrolls away, the bottom bar takes over. */}
              <div className="mt-4 lg:hidden">
                <ContactRevealInline />
              </div>

              {/* Quick facts — 2×2 on phones, one row on larger screens */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:grid-cols-4">
                <Fact
                  icon={BriefcaseBusiness}
                  label="Experience"
                  value={professional.experience != null ? `${professional.experience} years` : "—"}
                />
                <Fact icon={Wrench} label="Services" value={professional.services.length} />
                <Fact icon={MapPin} label="Areas served" value={professional.serviceAreas.length} />
                <Fact icon={CalendarCheck} label="Verified" value={verifiedOn ?? "Yes"} />
              </div>

              {professional.bio && (
                <p className="mt-4 border-t pt-4 text-sm leading-relaxed sm:mt-5 sm:pt-5 sm:text-base">
                  {professional.bio}
                </p>
              )}
            </div>

            {/* Verification */}
            <div className="flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <ShieldCheck className="size-5" />
              </span>
              <div className="space-y-1">
                <p className="font-display font-bold text-ink">Verified by Hathodi</p>
                <ul className="space-y-1 text-sm">
                  <li className="flex items-center gap-1.5">
                    <BadgeCheck className="size-4 text-emerald-600" />
                    {verificationLine(professional)}
                  </li>
                  {verifiedOn && (
                    <li className="flex items-center gap-1.5">
                      <CalendarCheck className="size-4 text-emerald-600" />
                      Verified in {verifiedOn}
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* Services & pricing */}
            <Section title="Services & pricing" icon={IndianRupee} count={`${professional.services.length} listed`}>
              {professional.services.length > 0 ? (
                <ul className="divide-y">
                  {professional.services.map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-4 py-3">
                      <span>{s.service.name}</span>
                      <span className="shrink-0 font-display font-bold text-ink">
                        {s.price != null ? (
                          formatRupees(s.price)
                        ) : (
                          <span className="font-sans text-sm font-normal text-muted-foreground">Ask on call</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No services listed yet.</p>
              )}
              <p className="text-xs text-muted-foreground">Final price depends on the job — confirm it on the call.</p>
            </Section>

            {/* Service areas */}
            <Section
              title="Areas served"
              icon={MapPin}
              count={`${professional.serviceAreas.length} ${professional.serviceAreas.length === 1 ? "area" : "areas"}`}
            >
              {professional.serviceAreas.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {professional.serviceAreas.map((a) => {
                    const label = a.coversEntireCity
                      ? `${a.city.name} (entire city)`
                      : `${a.locality?.name ? `${a.locality.name}, ` : ""}${a.city.name}`;
                    // Each area links to this trade's listing for that place (internal linking, and a way on for the customer).
                    const href = !profession?.slug
                      ? null
                      : a.locality?.slug && !a.coversEntireCity
                        ? ROUTES.marketplace.professionCityLocality(profession.slug, a.city.slug, a.locality.slug)
                        : ROUTES.marketplace.professionCity(profession.slug, a.city.slug);
                    const chip = "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm";
                    return href ? (
                      <Link
                        key={a.id}
                        href={href}
                        prefetch={false}
                        title={`${profession.name}s in ${label.replace(" (entire city)", "")}`}
                        className={`${chip} transition-colors hover:border-brand hover:text-brand`}
                      >
                        <MapPin className="size-3.5 text-muted-foreground" />
                        {label}
                      </Link>
                    ) : (
                      <span key={a.id} className={chip}>
                        <MapPin className="size-3.5 text-muted-foreground" />
                        {label}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No service areas listed yet.</p>
              )}
            </Section>

            {professional.gallery?.length > 0 && (
              <Section title="Photos of work" icon={Images} count={`${professional.gallery.length} photos`}>
                <ProfessionalGallery
                  items={professional.gallery}
                  name={professional.user?.name || "this professional"}
                />
              </Section>
            )}

            {reviews}
          </div>

          <ContactRevealSidebar />
        </div>

        {children}
      </div>
      <ContactRevealBar />
    </ContactRevealProvider>
  );
}
