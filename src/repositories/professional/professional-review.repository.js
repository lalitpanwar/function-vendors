/**
 * -------------------------------
 * File: professional-review.repository.js
 *
 * Purpose: Database operations for ProfessionalReview (a customer's star
 * rating + optional text on a professional).
 *
 * `isApproved` means "shown publicly". New reviews start pending (false) and
 * only a staff member with APPROVE_REVIEWS can approve one. Only approved
 * reviews count toward Professional.averageRating / totalReviews.
 *
 * RESPONSIBILITIES:
 * - Find a customer's review of a professional
 * - Create/update (upsert) a review
 * - Visible reviews for a profile, rating stats and per-star breakdown
 * - All reviews for staff moderation; show/hide one
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findReviewByUserAndProfessional(userId, professionalId) {
  return prisma.professionalReview.findUnique({
    where: { professionalId_userId: { professionalId, userId } },
  });
}

export async function findReviewById(id) {
  return prisma.professionalReview.findUnique({ where: { id } });
}

// Every new review, and every edit of one, waits for staff approval
// (isApproved false). Until approved it is not public and not in the rating.
export async function upsertReview({ professionalId, userId, rating, review }, client = prisma) {
  return client.professionalReview.upsert({
    where: { professionalId_userId: { professionalId, userId } },
    create: { professionalId, userId, rating, review, isApproved: false },
    update: { rating, review, isApproved: false },
  });
}

export async function setReviewVisibility(id, isApproved, client = prisma) {
  return client.professionalReview.update({ where: { id }, data: { isApproved } });
}

export async function getVisibleReviewStats(professionalId, client = prisma) {
  const result = await client.professionalReview.aggregate({
    where: { professionalId, isApproved: true },
    _avg: { rating: true },
    _count: { _all: true },
  });
  return { average: result._avg.rating ?? 0, count: result._count._all };
}

export async function countVisibleReviewsByRating(professionalId) {
  return prisma.professionalReview.groupBy({
    by: ["rating"],
    where: { professionalId, isApproved: true },
    _count: { _all: true },
  });
}

export async function findVisibleReviews(professionalId, take) {
  return prisma.professionalReview.findMany({
    where: { professionalId, isApproved: true },
    orderBy: { updatedAt: "desc" },
    take,
    select: { id: true, rating: true, review: true, updatedAt: true, user: { select: { name: true } } },
  });
}

export async function findAllReviewsForModeration() {
  return prisma.professionalReview.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, phone: true } },
      professional: { select: { id: true, professionalCode: true, user: { select: { name: true } } } },
    },
  });
}
