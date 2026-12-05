import {
  SkeletonAvatar,
  SkeletonCardShell,
  SkeletonContainer,
  SkeletonGrid,
  SkeletonRegion,
  SkeletonText,
} from "@/components/shared/Skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Marketplace skeletons — each mirrors the real component's size so nothing
 * jumps when the data arrives:
 *   ProfessionalCardSkeleton  ↔ ProfessionalCard
 *   CompactCardSkeleton       ↔ SimilarProfessionals cards
 *   PageHeroSkeleton          ↔ PageHero (lavender band)
 *   ProfileSkeleton           ↔ ProfessionalProfileView
 *   CategoryTileSkeleton      ↔ ServiceCategoryCard
 * …plus whole-page ones for loading.js files.
 */

export function ProfessionalCardSkeleton() {
  return (
    <SkeletonCardShell className="shadow-xs">
      <div className="flex items-start gap-3 p-4 sm:p-5">
        <SkeletonAvatar className="size-12 sm:size-14" />
        <div className="min-w-0 flex-1 space-y-2 pt-1">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <div className="space-y-2.5 border-t px-4 py-3 sm:px-5">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-3 sm:px-5">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
    </SkeletonCardShell>
  );
}

export function ProfessionalGridSkeleton({ count = 6 }) {
  return (
    <SkeletonGrid count={count}>
      <ProfessionalCardSkeleton />
    </SkeletonGrid>
  );
}

export function CompactCardSkeleton() {
  return (
    <SkeletonCardShell className="flex items-center gap-3 p-3">
      <SkeletonAvatar />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </SkeletonCardShell>
  );
}

/** Heading + grid of compact cards ("Similar professionals", "Recently viewed"). */
export function CompactCardsSectionSkeleton({ count = 3 }) {
  return (
    <section className="space-y-4">
      <Skeleton className="h-6 w-56" />
      <SkeletonGrid count={count} gap="gap-3">
        <CompactCardSkeleton />
      </SkeletonGrid>
    </section>
  );
}

export function CategoryTileSkeleton() {
  return (
    <SkeletonCardShell className="overflow-hidden">
      <Skeleton className="aspect-[3/2] w-full rounded-none" />
      <div className="flex items-center justify-between gap-2 p-4">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="size-8 rounded-full" />
      </div>
    </SkeletonCardShell>
  );
}

/** Lavender header band: breadcrumbs, title, subtitle (+ optional search-bar slot). */
export function PageHeroSkeleton({ withSearch = false, withIcon = false }) {
  return (
    <section className="border-b border-brand-line bg-brand-soft">
      <SkeletonContainer className="space-y-4 pt-4 pb-6 sm:space-y-5 sm:pt-6 sm:pb-10">
        <Skeleton className="h-4 w-40 bg-white/70" />
        <div className="flex items-start gap-4">
          {withIcon && <Skeleton className="size-14 shrink-0 rounded-2xl bg-white/70" />}
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-8 w-3/4 max-w-md bg-white/70 sm:h-9" />
            <Skeleton className="h-4 w-2/3 max-w-sm bg-white/70" />
          </div>
        </div>
        {withSearch && <Skeleton className="h-[83px] w-full max-w-4xl rounded-2xl bg-white/80" />}
      </SkeletonContainer>
    </section>
  );
}

/** Listing / landing / city pages. */
export function ListingPageSkeleton({ withSearch = false, cards = 6 }) {
  return (
    <SkeletonRegion label="Loading professionals">
      <PageHeroSkeleton withSearch={withSearch} />
      <SkeletonContainer className="space-y-6 py-8">
        <Skeleton className="h-4 w-32" />
        <ProfessionalGridSkeleton count={cards} />
      </SkeletonContainer>
    </SkeletonRegion>
  );
}

/** Simple grids of links/tiles (cities, trades) under a hero. */
export function TilesPageSkeleton({ tiles = 6 }) {
  return (
    <SkeletonRegion label="Loading">
      <PageHeroSkeleton />
      <SkeletonContainer className="py-8">
        <SkeletonGrid count={tiles}>
          <Skeleton className="h-16 w-full rounded-2xl" />
        </SkeletonGrid>
      </SkeletonContainer>
    </SkeletonRegion>
  );
}

/** Reviews card on the profile page. */
export function ReviewsSkeleton() {
  return (
    <SkeletonCardShell className="space-y-4 p-5 sm:p-6">
      <Skeleton className="h-6 w-44" />
      <Skeleton className="h-10 w-48 rounded-full" />
      <SkeletonText lines={2} />
    </SkeletonCardShell>
  );
}

/** The professional profile page (identity card, facts, contact card). */
export function ProfileSkeleton() {
  return (
    <SkeletonRegion label="Loading profile" className="bg-brand-soft">
      <SkeletonContainer className="space-y-5 py-6 sm:py-8">
        <Skeleton className="h-4 w-64 bg-white/70" />
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-6">
            <SkeletonCardShell className="p-5 sm:p-6">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-5">
                <Skeleton className="size-28 shrink-0 rounded-full sm:size-32" />
                <div className="w-full flex-1 space-y-3">
                  <Skeleton className="mx-auto h-8 w-2/3 sm:mx-0" />
                  <Skeleton className="mx-auto h-5 w-1/3 sm:mx-0" />
                  <Skeleton className="mx-auto h-4 w-1/2 sm:mx-0" />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 rounded-xl" />
                ))}
              </div>
              <div className="mt-5 border-t pt-5">
                <SkeletonText lines={2} />
              </div>
            </SkeletonCardShell>
            <SkeletonCardShell className="space-y-3 p-5 sm:p-6">
              <Skeleton className="h-6 w-40" />
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </SkeletonCardShell>
          </div>
          <SkeletonCardShell className="hidden h-fit space-y-3 p-5 lg:block">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-12 w-full rounded-full" />
            <Skeleton className="h-12 w-full rounded-full" />
          </SkeletonCardShell>
        </div>
      </SkeletonContainer>
    </SkeletonRegion>
  );
}

/** Home page sections below the hero (category tiles). */
export function HomeSectionsSkeleton() {
  return (
    <SkeletonRegion label="Loading">
      <SkeletonContainer className="space-y-8 py-16">
        <div className="space-y-2">
          <Skeleton className="mx-auto h-8 w-72" />
          <Skeleton className="mx-auto h-4 w-56" />
        </div>
        <SkeletonGrid count={4} columns="grid-cols-2 lg:grid-cols-4">
          <CategoryTileSkeleton />
        </SkeletonGrid>
      </SkeletonContainer>
    </SkeletonRegion>
  );
}

/** Home page: hero + search + category tiles. */
export function HomePageSkeleton() {
  return (
    <SkeletonRegion label="Loading Hathodi">
      <section className="bg-brown/90">
        <div className="mx-auto max-w-4xl space-y-7 px-4 pt-16 pb-20 text-center sm:px-6 sm:pt-24 sm:pb-28">
          <Skeleton className="mx-auto h-7 w-56 rounded-full bg-white/15" />
          <div className="space-y-3">
            <Skeleton className="mx-auto h-10 w-4/5 bg-white/15 sm:h-14" />
            <Skeleton className="mx-auto h-10 w-3/5 bg-white/15 sm:h-14" />
          </div>
          <Skeleton className="mx-auto h-5 w-2/3 bg-white/15" />
          <Skeleton className="mx-auto h-[86px] w-full max-w-3xl rounded-2xl bg-white/90" />
        </div>
      </section>
      <SkeletonContainer className="space-y-8 py-16">
        <div className="space-y-2">
          <Skeleton className="mx-auto h-8 w-72" />
          <Skeleton className="mx-auto h-4 w-56" />
        </div>
        <SkeletonGrid count={4} columns="grid-cols-2 lg:grid-cols-4">
          <CategoryTileSkeleton />
        </SkeletonGrid>
      </SkeletonContainer>
    </SkeletonRegion>
  );
}

/** Static content pages (about…). */
export function ContentPageSkeleton() {
  return (
    <SkeletonRegion label="Loading">
      <PageHeroSkeleton />
      <SkeletonContainer className="max-w-3xl space-y-6 py-10">
        <SkeletonText lines={4} />
        <SkeletonText lines={3} />
        <SkeletonGrid count={3} columns="sm:grid-cols-3">
          <Skeleton className="h-28 w-full rounded-2xl" />
        </SkeletonGrid>
      </SkeletonContainer>
    </SkeletonRegion>
  );
}

/** "My contacts" style list of cards. */
export function ContactListSkeleton({ rows = 4 }) {
  return (
    <SkeletonRegion label="Loading your contacts">
      <PageHeroSkeleton />
      <SkeletonContainer className="space-y-3 py-8">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonCardShell key={i} className="flex items-center gap-3 p-4">
            <SkeletonAvatar className="size-14" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="h-9 w-24 rounded-full" />
          </SkeletonCardShell>
        ))}
      </SkeletonContainer>
    </SkeletonRegion>
  );
}
