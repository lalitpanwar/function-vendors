import { MessageSquareText, Star } from "lucide-react";

import { ReviewButton } from "@/components/marketplace/ReviewButton";
import { StarRating } from "@/components/marketplace/StarRating";

function formatReviewDate(value) {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Reviews section of a public profile: average + per-star breakdown, the
 * latest reviews, and the "Rate this professional" button.
 */
export function ProfessionalReviews({ professionalId, professionalName, reviews, isCustomerLoggedIn, eligibility, autoOpen }) {
  const { average, count, breakdown, latest } = reviews;

  return (
    <section id="reviews" className="scroll-mt-24 space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-ink">Ratings & reviews</h2>
        <ReviewButton
          professionalId={professionalId}
          professionalName={professionalName}
          isCustomerLoggedIn={isCustomerLoggedIn}
          eligibility={eligibility}
          autoOpen={autoOpen}
        />
      </div>

      {count === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-secondary/60 py-8 text-center">
          <MessageSquareText className="size-6 text-muted-foreground" />
          <p className="font-medium text-ink">No reviews yet</p>
          <p className="max-w-xs text-sm text-muted-foreground">
            Contacted {professionalName || "this professional"}? Be the first to rate them.
          </p>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid gap-5 rounded-xl bg-secondary/60 p-4 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-8 sm:p-5">
            <div className="text-center sm:px-4">
              <p className="font-display text-5xl font-extrabold text-ink">{average.toFixed(1)}</p>
              <StarRating value={average} starClassName="size-5" className="mt-1" />
              <p className="mt-1 text-sm text-muted-foreground">
                {count} {count === 1 ? "review" : "reviews"}
              </p>
            </div>
            <ul className="space-y-1.5">
              {breakdown.map(({ stars, count: starCount }) => (
                <li key={stars} className="flex items-center gap-2 text-sm">
                  <span className="w-3 text-right text-muted-foreground">{stars}</span>
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-background">
                    <span
                      className="block h-full rounded-full bg-amber-400"
                      style={{ width: `${count ? (starCount / count) * 100 : 0}%` }}
                    />
                  </span>
                  <span className="w-6 text-right text-xs text-muted-foreground">{starCount}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Latest */}
          <ul className="divide-y">
            {latest.map((r) => (
              <li key={r.id} className="space-y-1.5 py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-sm font-bold text-ink">
                      {r.author.charAt(0).toUpperCase()}
                    </span>
                    <span className="font-medium text-ink">{r.author}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatReviewDate(r.date)}</span>
                </div>
                <StarRating value={r.rating} />
                {r.review && <p className="leading-relaxed whitespace-pre-line">{r.review}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
