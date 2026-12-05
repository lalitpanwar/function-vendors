/**
 * ----------------------------------
 * File: professional-review.service.js
 *
 * Purpose: customer ratings & reviews of professionals
 *
 * RESPONSIBILITIES:
 * - Eligibility: only a customer who has unlocked this professional's number
 *   (a ContactReveal for their phone) may review them — keeps out reviews
 *   from people who never actually dealt with the professional
 * - Submit (create or edit) a review — one per customer per professional
 * - Show/hide a review (staff moderation)
 * - Keep Professional.averageRating / totalReviews in sync with the
 *   visible reviews, in the same transaction as the change
 * - Public review data for a profile (stats, per-star breakdown, latest)
 * - Every review, for the staff moderation page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { MARKETPLACE_REVALIDATE_SECONDS, MARKETPLACE_TAG } from "@/lib/marketplace-cache";
import { hasCustomerContactedProfessional } from "@/repositories/lead/contact-reveal.repository";
import { findProfessionalPhoneById } from "@/repositories/marketplace/professional.repository";
import { updateProfessionalProfile } from "@/repositories/professional/professional.repository";
import {
  countVisibleReviewsByRating,
  findAllReviewsForModeration,
  findReviewById,
  findReviewByUserAndProfessional,
  findVisibleReviews,
  getVisibleReviewStats,
  setReviewVisibility,
  upsertReview,
} from "@/repositories/professional/professional-review.repository";

const LATEST_REVIEWS_COUNT = 10;

async function syncProfessionalRating(professionalId, tx) {
  const { average, count } = await getVisibleReviewStats(professionalId, tx);
  await updateProfessionalProfile(
    professionalId,
    { averageRating: Math.round(average * 10) / 10, totalReviews: count },
    tx,
  );
}

/**
 * Can this signed-in customer review this professional?
 * @returns {{ canReview: boolean, reason: "NOT_CONTACTED" | null, existing: object | null }}
 */
export async function getReviewEligibility({ userId, phone }, professionalId) {
  const [contacted, existing] = await Promise.all([
    hasCustomerContactedProfessional(phone, professionalId),
    findReviewByUserAndProfessional(userId, professionalId),
  ]);
  return {
    canReview: contacted,
    reason: contacted ? null : "NOT_CONTACTED",
    existing: existing ? { rating: existing.rating, review: existing.review ?? "" } : null,
  };
}

export async function submitReview({ userId, phone }, professionalId, { rating, review }) {
  // Re-checks the professional is ACTIVE (a hidden/suspended profile can't be reviewed).
  const professionalPhone = await findProfessionalPhoneById(professionalId);
  if (!professionalPhone) {
    return errorResponse("This professional isn't available for reviews.");
  }
  if (professionalPhone === phone) {
    return errorResponse("You can't review yourself.");
  }

  const contacted = await hasCustomerContactedProfessional(phone, professionalId);
  if (!contacted) {
    return errorResponse("You can rate a professional after contacting them through Hathodi.");
  }

  const existing = await findReviewByUserAndProfessional(userId, professionalId);

  await prisma.$transaction(async (tx) => {
    await upsertReview({ professionalId, userId, rating, review }, tx);
    await syncProfessionalRating(professionalId, tx);
  });

  return successResponse(
    existing
      ? "Your review was updated and will show again once our team approves it."
      : "Thanks! Your review will show on the profile once our team approves it.",
  );
}

export async function changeReviewVisibility(reviewId, visible) {
  const review = await findReviewById(reviewId);
  if (!review) {
    return errorResponse("Review not found.");
  }

  await prisma.$transaction(async (tx) => {
    await setReviewVisibility(reviewId, visible, tx);
    await syncProfessionalRating(review.professionalId, tx);
  });

  return successResponse(visible ? "Review approved and live." : "Review hidden from the profile.");
}

export async function getReviewsForModeration() {
  return findAllReviewsForModeration();
}

async function loadPublicReviews(professionalId) {
  const [stats, breakdownRows, latest] = await Promise.all([
    getVisibleReviewStats(professionalId),
    countVisibleReviewsByRating(professionalId),
    findVisibleReviews(professionalId, LATEST_REVIEWS_COUNT),
  ]);

  const breakdown = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: breakdownRows.find((row) => row.rating === stars)?._count._all ?? 0,
  }));

  return {
    average: Math.round(stats.average * 10) / 10,
    count: stats.count,
    breakdown,
    latest: latest.map((r) => ({
      id: r.id,
      rating: r.rating,
      review: r.review,
      date: r.updatedAt,
      // First name only — the full name isn't needed to trust a review.
      author: r.user?.name?.trim().split(/\s+/)[0] || "Customer",
    })),
  };
}

export const getPublicReviews = unstable_cache(loadPublicReviews, ["marketplace-reviews"], {
  revalidate: MARKETPLACE_REVALIDATE_SECONDS,
  tags: [MARKETPLACE_TAG],
});
