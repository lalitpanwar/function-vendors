import { ProfessionalCta } from "@/components/marketplace/ProfessionalCta";
import { Suspense, cache } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  IndianRupee,
  LockKeyhole,
  MapPin,
  MessageCircle,
  PhoneCall,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { HomeFaq } from "@/components/marketplace/HomeFaq";
import { SiteJsonLd } from "@/components/seo/SiteJsonLd";
import { ProfessionalSearchBar } from "@/components/marketplace/ProfessionalSearchBar";
import { ProfessionalCard, ProfessionalGrid } from "@/components/marketplace/ProfessionalCard";
import { SectionHeading } from "@/components/marketplace/PageHero";
import { ServiceCategoryCard } from "@/components/marketplace/ServiceCategoryCard";
import { brandButton } from "@/components/marketplace/brand-button";
import { getHomeData } from "@/services/marketplace/get-home-data.service";
import { getSearchOptions } from "@/services/marketplace/get-search-options.service";
import { ROUTES } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { homeSeo } from "@/lib/seo-templates";
import { getVisitorPrefs } from "@/lib/visitor-prefs-server";
import { HomeSectionsSkeleton } from "@/components/marketplace/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { getRecentlyViewed, getRecommendations } from "@/services/marketplace/get-recommendations.service";
import { SimilarProfessionals } from "@/components/marketplace/SimilarProfessionals";
import { ClearHistoryButton } from "@/components/marketplace/ClearHistoryButton";

export const metadata = buildMetadata({ ...homeSeo(), path: "/" });

// Below this, a "N verified professionals" line undersells more than it reassures.
const MIN_PROFESSIONALS_FOR_STAT = 10;

const HERO_TRUST = [
  { icon: ShieldCheck, label: "Verified on call" },
  { icon: PhoneCall, label: "Talk directly" },
  { icon: IndianRupee, label: "Prices upfront" },
];

const HOW_IT_WORKS = [
  { icon: Search, title: "Search", description: "Pick a service and your city. Browsing is free, no sign-up needed." },
  {
    icon: UserCheck,
    title: "Compare",
    description: "Check experience, prices and the areas each verified pro covers.",
  },
  {
    icon: MessageCircle,
    title: "Contact",
    description: "Verify your number once with an OTP, then call or WhatsApp directly.",
  },
];

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Verified on call",
    description: "Our team speaks to every professional by video or audio before the profile goes live.",
  },
  {
    icon: BadgeCheck,
    title: "Details confirmed",
    description: "Identity, name and address are checked during verification.",
  },
  {
    icon: LockKeyhole,
    title: "Numbers protected",
    description: "Phone numbers are shown only to OTP-verified customers, not to spam bots.",
  },
];

// Same data is read by the hero and the sections below it — once per request.
const getHome = cache(getHomeData);
const getOptions = cache(getSearchOptions);

/** Search box + popular trades. The only part of the hero that waits for the database. */
async function HeroSearch() {
  const prefs = await getVisitorPrefs();
  const [home, searchOptions] = await Promise.all([getHome(), getOptions()]);
  const { professions } = home;

  return (
    <>
      <div className="mx-auto max-w-3xl text-left">
        <ProfessionalSearchBar
          professions={searchOptions.professions}
          cities={searchOptions.cities}
          // Start from the city they searched last time.
          initialCityId={searchOptions.cities.some((c) => c.id === prefs.cities[0]) ? prefs.cities[0] : undefined}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-sm text-white/75">Popular:</span>
        {professions.slice(0, 6).map((profession) => (
          <Link
            key={profession.id}
            prefetch={false}
            href={ROUTES.marketplace.professionPillar(profession.slug)}
            className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-ink"
          >
            {profession.name}
          </Link>
        ))}
      </div>
    </>
  );
}

/** Placeholder for HeroSearch — same height as the real thing, so the hero doesn't jump. */
function HeroSearchSkeleton() {
  return (
    <>
      <Skeleton className="mx-auto h-[86px] w-full max-w-3xl rounded-2xl bg-white/90" />
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-sm text-white/75">Popular:</span>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-7 w-20 rounded-full bg-white/15" />
        ))}
      </div>
    </>
  );
}

/** Hero — photo in the background, the search box front and centre. Static, so it is the first thing painted. */
function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-ink">
      <Image
        src="/images/hero-bg.webp"
        alt=""
        fill
        priority
        quality={40}
        sizes="100vw"
        className="-z-20 object-cover object-[30%_center]"
      />
      {/* Warm brown/maroon wash (not black) so white text and the search box read clearly */}
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-brown/85 via-ink/75 to-brown/90" />

      <div className="mx-auto max-w-4xl space-y-7 px-4 pt-16 pb-20 text-center sm:px-6 sm:pt-24 sm:pb-28">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          <BadgeCheck className="size-3.5 text-white" />
          Every professional verified by our team
        </span>

        <div className="space-y-3">
          <h1 className="font-display text-3xl leading-[1.1] font-extrabold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
            Find trusted local experts near you
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-white/85">
            Electricians, plumbers, carpenters and painters. Search by service and city, then call them directly.
          </p>
        </div>

        {/* The search box and the trade chips need data; the rest of the hero doesn't,
              so it paints at once and only these two wait. */}
        <Suspense fallback={<HeroSearchSkeleton />}>
          <HeroSearch />
        </Suspense>

        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/85">
          {HERO_TRUST.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-1.5">
              <Icon className="size-4 text-white/70" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Everything below the hero. */
async function HomeSections() {
  // Personal bits come from this visitor's own recent searches/views
  // (a first-party cookie — see lib/visitor-prefs.js); first-time visitors
  // simply don't get these sections.
  const prefs = await getVisitorPrefs();
  const [home, searchOptions, recommended, recentlyViewed] = await Promise.all([
    getHome(),
    getOptions(),
    getRecommendations(prefs, { limit: 6 }),
    getRecentlyViewed(prefs, { limit: 6 }),
  ]);

  const { professions, cities, featuredProfessionals, totalProfessionals } = home;

  return (
    <>
      {/* FOR YOU — from this visitor's own searches and views */}
      {(recommended.professionals.length > 0 || recentlyViewed.length > 0) && (
        <section className="border-b border-brand-line bg-brand-soft px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-6xl space-y-10">
            {recommended.professionals.length > 0 && (
              <div className="space-y-6">
                <SectionHeading
                  title="Recommended for you"
                  subtitle={
                    recommended.professionName && recommended.cityName
                      ? `Top-rated ${recommended.professionName.toLowerCase()}s and more in ${recommended.cityName}, based on your searches.`
                      : recommended.cityName
                        ? `Top-rated professionals in ${recommended.cityName}, based on your searches.`
                        : "Based on what you searched and viewed."
                  }
                />
                <ProfessionalGrid>
                  {recommended.professionals.map((professional) => (
                    <ProfessionalCard key={professional.id} professional={professional} />
                  ))}
                </ProfessionalGrid>
              </div>
            )}
            <SimilarProfessionals
              professionals={recentlyViewed}
              title="Recently viewed"
              action={<ClearHistoryButton />}
            />
          </div>
        </section>
      )}

      {/* WHAT KIND OF SERVICE */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-8">
          <SectionHeading
            title="What kind of service do you need?"
            subtitle="Pick a service to see verified professionals near you."
          />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {professions.map((profession) => (
              <ServiceCategoryCard
                key={profession.id}
                slug={profession.slug}
                name={profession.name}
                href={ROUTES.marketplace.professionPillar(profession.slug)}
                count={profession.count}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CITIES */}
      {cities.length > 0 && (
        <section className="border-t bg-cream px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl space-y-8">
            <SectionHeading
              title="Find professionals in your city"
              subtitle="Verified local experts in these cities, with more joining every week."
              action={
                <Button asChild className={brandButton({ variant: "outline" })}>
                  <Link href={ROUTES.marketplace.cities}>
                    All cities
                    <ArrowRight />
                  </Link>
                </Button>
              }
            />
            <div className="flex flex-wrap justify-center gap-3">
              {cities.map(({ city, count }) => (
                <Link
                  key={city.id}
                  prefetch={false}
                  href={ROUTES.marketplace.cityHub(city.slug)}
                  className="group flex w-[calc(50%-0.375rem)] items-center gap-3 rounded-2xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md sm:w-64"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                    <MapPin className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-display font-bold text-ink">{city.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {count} verified {count === 1 ? "pro" : "pros"}
                      {city.state?.name ? ` · ${city.state.name}` : ""}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* RECENTLY VERIFIED */}
      {featuredProfessionals.length > 0 && (
        <section className="border-t px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl space-y-8">
            <SectionHeading
              title="Recently verified professionals"
              subtitle={
                totalProfessionals >= MIN_PROFESSIONALS_FOR_STAT
                  ? `${totalProfessionals}+ verified professionals and counting.`
                  : "Freshly verified by our team."
              }
              action={
                <Button asChild className={brandButton({ variant: "outline" })}>
                  <Link href={ROUTES.marketplace.professionals}>
                    See all
                    <ArrowRight />
                  </Link>
                </Button>
              }
            />
            <ProfessionalGrid>
              {featuredProfessionals.map((professional) => (
                <ProfessionalCard key={professional.id} professional={professional} />
              ))}
            </ProfessionalGrid>
          </div>
        </section>
      )}

      {/* HOW IT WORKS — the one section on the light brand wash */}
      <section className="border-t border-brand-line bg-brand-soft px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-10">
          <SectionHeading title="How Hathodi works" subtitle="Get help in three simple steps." />
          <ol className="grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map(({ icon: Icon, title, description }, index) => (
              <li key={title} className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-6 text-center">
                <span className="relative flex size-14 items-center justify-center rounded-2xl bg-secondary text-foreground">
                  <Icon className="size-6" />
                  <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-ink text-xs font-bold text-white ring-4 ring-card">
                    {index + 1}
                  </span>
                </span>
                <p className="font-display text-lg font-bold text-ink">{title}</p>
                <p className="max-w-xs text-sm text-muted-foreground">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* WHY TRUST */}
      <section className="border-t px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-10">
          <SectionHeading
            title="Why customers trust us"
            subtitle="Every profile is checked by a real person before it goes live."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {TRUST_POINTS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-6 text-center">
                <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <Icon className="size-6" />
                </span>
                <p className="font-display text-lg font-bold text-ink">{title}</p>
                <p className="max-w-xs text-sm text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t bg-cream px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-8">
          <SectionHeading
            title="Frequently asked questions"
            subtitle="Everything you need to know about finding and contacting professionals on Hathodi."
          />
          <HomeFaq />
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 py-16 sm:px-6">
        <ProfessionalCta layout="band" className="mx-auto max-w-6xl" />
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="bg-card">
      <SiteJsonLd />
      <HomeHero />
      <Suspense fallback={<HomeSectionsSkeleton />}>
        <HomeSections />
      </Suspense>
    </div>
  );
}
