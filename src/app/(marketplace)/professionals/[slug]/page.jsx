import { Suspense, cache } from "react";
import { auth } from "@/auth";
import { notFound, permanentRedirect } from "next/navigation";

import { ProfessionalProfileView } from "@/components/marketplace/ProfessionalProfileView";
import { SeoBreadcrumbs } from "@/components/marketplace/SeoBreadcrumbs";
import { FindMoreProfessionals } from "@/components/marketplace/FindMoreProfessionals";
import { ProfessionalReviews } from "@/components/marketplace/ProfessionalReviews";
import { SimilarProfessionals } from "@/components/marketplace/SimilarProfessionals";
import { CompactCardsSectionSkeleton, ReviewsSkeleton } from "@/components/marketplace/skeletons";
import { getProfessionalDetail } from "@/services/marketplace/get-professional-detail.service";
import { getSearchOptions } from "@/services/marketplace/get-search-options.service";
import { getSimilarProfessionals } from "@/services/marketplace/get-similar-professionals.service";
import { getPublicReviews, getReviewEligibility } from "@/services/review/professional-review.service";
import { isCustomer } from "@/middleware/role";
import { buildProfessionalSlug, extractProfessionalCodeFromSlug } from "@/lib/professional-slug";
import { getPrimaryProfession } from "@/lib/profession-style";
import { ROUTES } from "@/lib/routes";
import { SITE_URL } from "@/lib/site-url";
import { buildMetadata } from "@/lib/seo";
import { profileSeo } from "@/lib/seo-templates";
import { JsonLd } from "@/components/seo/JsonLd";
import { profileSchema } from "@/lib/schema";
import { TrackVisit } from "@/components/marketplace/TrackVisit";
import { getVisitorPrefs } from "@/lib/visitor-prefs-server";
import { getRecentlyViewed } from "@/services/marketplace/get-recommendations.service";

// generateMetadata and the page both need the profile — fetch it once per request.
const getProfile = cache((code) => getProfessionalDetail(code));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const code = extractProfessionalCodeFromSlug(slug);
  if (!code) return { title: "Professional not found", robots: { index: false } };

  const professional = await getProfile(code);
  if (!professional) return { title: "Professional not found", robots: { index: false } };

  const canonicalSlug = buildProfessionalSlug({ name: professional.user?.name, professionalCode: code });

  // This route has its own share card (./opengraph-image.jsx).
  return buildMetadata({
    ...profileSeo({ professional }),
    path: ROUTES.marketplace.professionalProfile(canonicalSlug),
    defaultImage: false,
  });
}

// Fetched once per request even though several sections below need them.
const getReviews = cache((professionalId) => getPublicReviews(professionalId));

/** JSON-LD (with the review rating). */
async function ProfileStructuredData({ professional, url, professionName }) {
  const reviews = await getReviews(professional.id);
  return <JsonLd data={profileSchema({ professional, path: new URL(url).pathname, reviews })} />;
}

/** Ratings & reviews card — needs the signed-in customer to know if they may rate. */
async function ReviewsSection({ professional, autoOpen }) {
  const session = await auth();
  const isCustomerLoggedIn = Boolean(session && isCustomer(session.user?.roles ?? []));
  const [reviews, eligibility] = await Promise.all([
    getReviews(professional.id),
    isCustomerLoggedIn
      ? getReviewEligibility({ userId: session.user.id, phone: session.user.phone }, professional.id)
      : null,
  ]);
  return (
    <ProfessionalReviews
      professionalId={professional.id}
      professionalName={professional.user?.name}
      reviews={reviews}
      isCustomerLoggedIn={isCustomerLoggedIn}
      eligibility={eligibility}
      autoOpen={autoOpen}
    />
  );
}

/** Similar professionals (or a pre-filled search) + what this visitor viewed recently. */
async function MoreProfessionals({ professional, profession, city, prefs }) {
  const [similar, recentlyViewed] = await Promise.all([
    getSimilarProfessionals(professional),
    getRecentlyViewed(prefs, { exclude: professional.professionalCode, limit: 3 }),
  ]);
  // No one else of this trade in this city → offer a pre-filled search instead.
  const searchOptions = similar.length === 0 ? await getSearchOptions() : null;

  return (
    <>
      {searchOptions ? (
        <FindMoreProfessionals
          professions={searchOptions.professions}
          cities={searchOptions.cities}
          profession={profession}
          cityId={city?.id}
        />
      ) : (
        <SimilarProfessionals professionals={similar} professionName={profession?.name} cityName={city?.name} />
      )}
      <SimilarProfessionals professionals={recentlyViewed} title="Recently viewed" />
    </>
  );
}

export default async function ProfessionalProfilePage({ params, searchParams }) {
  const { slug } = await params;
  const { rate } = await searchParams;
  const code = extractProfessionalCodeFromSlug(slug);

  if (!code) {
    notFound();
  }

  const professional = await getProfile(code);

  if (!professional) {
    notFound();
  }

  // The slug's name portion is decorative (only the trailing code is looked
  // up) — if it's stale (professional renamed) or was hand-typed, redirect
  // (308) to the current canonical slug so search engines only ever see one URL
  // per professional.
  const canonicalSlug = buildProfessionalSlug({ name: professional.user?.name, professionalCode: code });
  if (slug !== canonicalSlug) {
    permanentRedirect(ROUTES.marketplace.professionalProfile(canonicalSlug));
  }

  const profession = getPrimaryProfession(professional);
  const city = professional.serviceAreas[0]?.city;
  const url = `${SITE_URL}${ROUTES.marketplace.professionalProfile(canonicalSlug)}`;
  const prefs = await getVisitorPrefs();

  const breadcrumbs = [
    { label: "Home", href: "/" },
    ...(profession ? [{ label: profession.name, href: ROUTES.marketplace.professionPillar(profession.slug) }] : []),
    ...(profession && city
      ? [{ label: city.name, href: ROUTES.marketplace.professionCity(profession.slug, city.slug) }]
      : []),
    { label: professional.user?.name || "Professional" },
  ];

  return (
    // Light brand-tinted ground (matches the listing pages' header band) so the
    // white profile cards stand out.
    <div className="bg-brand-soft">
      <div className="mx-auto max-w-6xl space-y-4 px-4 pt-3 pb-6 sm:space-y-5 sm:px-6 sm:py-8">
        {/* Reviews feed the rating in the structured data, so it streams in with them. */}
        <Suspense fallback={null}>
          <ProfileStructuredData professional={professional} url={url} professionName={profession?.name} />
        </Suspense>
        {/* Remember this view (trade, city, profile) for recommendations. */}
        <TrackVisit professionalCode={professional.professionalCode} professionId={profession?.id} cityId={city?.id} />
        <SeoBreadcrumbs items={breadcrumbs} />
        <ProfessionalProfileView
          professional={professional}
          shareUrl={url}
          reviews={
            <Suspense fallback={<ReviewsSkeleton />}>
              <ReviewsSection professional={professional} autoOpen={rate === "1"} />
            </Suspense>
          }
        >
          {/* Below the fold: streams in after the profile itself is on screen. */}
          <Suspense fallback={<CompactCardsSectionSkeleton />}>
            <MoreProfessionals professional={professional} profession={profession} city={city} prefs={prefs} />
          </Suspense>
        </ProfessionalProfileView>
      </div>
    </div>
  );
}
