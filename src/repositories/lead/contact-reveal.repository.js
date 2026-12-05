/**
 * -------------------------------
 * File: contact-reveal.repository.js
 *
 * Purpose: Database operations for ContactReveal (a customer's daily
 * phone-number reveal credits for a professional).
 *
 * RESPONSIBILITIES:
 * - Find a reveal (already unlocked this day?)
 * - Count a phone's reveals for a day
 * - Create a reveal
 * - Find all reveals for a customer (contact history)
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findContactReveal(customerPhone, professionalId, revealDate) {
  return prisma.contactReveal.findUnique({
    where: { customerPhone_professionalId_revealDate: { customerPhone, professionalId, revealDate } },
  });
}

export async function countContactRevealsForPhone(customerPhone, revealDate) {
  return prisma.contactReveal.count({ where: { customerPhone, revealDate } });
}

export async function createContactReveal(data) {
  return prisma.contactReveal.create({ data });
}

export async function findContactRevealsByCustomerPhone(customerPhone) {
  return prisma.contactReveal.findMany({
    where: { customerPhone },
    orderBy: { createdAt: "desc" },
    include: {
      professional: {
        include: {
          user: true,
          professions: { include: { profession: true } },
          serviceAreas: { where: { isActive: true }, include: { city: true, locality: true } },
        },
      },
    },
  });
}

// Has this customer phone ever unlocked this professional (any day)? —
// the eligibility check for leaving a review.
export async function hasCustomerContactedProfessional(customerPhone, professionalId) {
  const reveal = await prisma.contactReveal.findFirst({
    where: { customerPhone, professionalId },
    select: { id: true },
  });
  return Boolean(reveal);
}
