/**
 * -------------------------------
 * File: professional.repository.js (marketplace)
 *
 * Purpose: Database operations for Professional, scoped to what an
 * anonymous marketplace visitor is allowed to see.
 *
 * RESPONSIBILITIES:
 * - Search ACTIVE professionals by profession/city (paginated)
 * - Count ACTIVE professionals matching the same filters (for pagination)
 * - Find one ACTIVE professional's public detail by code
 * - Find one ACTIVE professional's phone (reveal-gated, see
 *   findProfessionalPhoneById below — never returned by any other query here)
 *
 * NOTE:
 * No business logic here. Every query in this file filters
 * status: "ACTIVE" unconditionally — this is the trust boundary between
 * staff-facing queries (src/repositories/professional/) and what an
 * anonymous visitor's request can reach. Never remove that filter.
 *
 * The phone number is NOT part of the normal profile fetch (see
 * src/services/marketplace/reveal-professional-contact.service.js for the
 * only path allowed to read it) — don't add it back to
 * PUBLIC_USER_DETAIL_SELECT.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

// Neither search results nor the profile detail query includes the phone
// number anymore — it's only reachable through the OTP-gated reveal flow.
const PUBLIC_USER_SELECT = { name: true, avatarUrl: true };
const PUBLIC_USER_DETAIL_SELECT = { name: true, avatarUrl: true };

function buildActiveProfessionalsWhere({ professionId, cityId, localityId }) {
  return {
    status: "ACTIVE",
    ...(professionId && { professions: { some: { professionId } } }),
    ...(cityId && {
      serviceAreas: {
        some: {
          cityId,
          isActive: true,
          // A professional who covers the whole city should still show up
          // on a locality-scoped page, even without a row for that exact
          // locality.
          ...(localityId && { OR: [{ localityId }, { coversEntireCity: true }] }),
        },
      },
    }),
  };
}

export async function findActiveProfessionals({ professionId, cityId, localityId, skip, take } = {}) {
  return prisma.professional.findMany({
    where: buildActiveProfessionalsWhere({ professionId, cityId, localityId }),
    orderBy: { publishedAt: "desc" },
    skip,
    take,
    include: {
      user: { select: PUBLIC_USER_SELECT },
      professions: { include: { profession: true } },
      // Price only — for the "from ₹X" line on result cards.
      services: { where: { isAvailable: true }, select: { price: true, service: { select: { professionId: true } } } },
      serviceAreas: {
        where: { isActive: true },
        include: { city: true, state: true, locality: true },
      },
    },
  });
}

export async function countActiveProfessionals({ professionId, cityId, localityId } = {}) {
  return prisma.professional.count({
    where: buildActiveProfessionalsWhere({ professionId, cityId, localityId }),
  });
}

export async function findActiveProfessionalByCode(professionalCode) {
  return prisma.professional.findFirst({
    where: { professionalCode, status: "ACTIVE" },
    include: {
      user: { select: PUBLIC_USER_DETAIL_SELECT },
      professions: { include: { profession: true } },
      services: {
        where: { isAvailable: true },
        include: { service: true },
      },
      serviceAreas: {
        where: { isActive: true },
        include: { city: true, state: true, locality: true },
      },
      // Only what the public gallery needs (no Cloudinary ids etc.).
      gallery: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: { id: true, fileUrl: true, title: true, width: true, height: true },
      },
    },
  });
}

// The one query in this file allowed to return a phone number — only called
// after a reveal has been authorized (see reveal-professional-contact.service.js).
// Re-checks status: "ACTIVE" itself rather than trusting the caller's id.
export async function findProfessionalPhoneById(professionalId) {
  const professional = await prisma.professional.findFirst({
    where: { id: professionalId, status: "ACTIVE" },
    select: { user: { select: { phone: true } } },
  });
  return professional?.user?.phone ?? null;
}

// ACTIVE professionals per profession — for the homepage service grid counts.
export async function countActiveProfessionalsByProfession() {
  return prisma.professionalProfession.groupBy({
    by: ["professionId"],
    where: { professional: { status: "ACTIVE" } },
    _count: { _all: true },
  });
}

// (professional, city) pairs from ACTIVE professionals' active service areas
// — the caller dedupes per city, since one professional can list several
// localities in the same city.
export async function findActiveServiceAreaCities() {
  return prisma.professionalServiceArea.findMany({
    where: { isActive: true, professional: { status: "ACTIVE" } },
    select: {
      professionalId: true,
      city: { select: { id: true, name: true, slug: true, state: { select: { name: true } } } },
    },
  });
}

// Other ACTIVE professionals for the "similar professionals" strip on a
// profile — only what the small card shows (no services/prices).
export async function findSimilarActiveProfessionals({ professionId, cityId, excludeIds = [], take }) {
  return prisma.professional.findMany({
    where: {
      ...buildActiveProfessionalsWhere({ professionId, cityId }),
      id: { notIn: excludeIds },
    },
    orderBy: { publishedAt: "desc" },
    take,
    select: {
      id: true,
      professionalCode: true,
      experience: true,
      averageRating: true,
      totalReviews: true,
      user: { select: PUBLIC_USER_SELECT },
      professions: { select: { isPrimary: true, profession: { select: { name: true, slug: true } } } },
      serviceAreas: {
        where: { isActive: true },
        select: { coversEntireCity: true, city: { select: { name: true } }, locality: { select: { name: true } } },
      },
    },
  });
}

// ---------- recommendations ----------

const LIST_INCLUDE = {
  user: { select: PUBLIC_USER_SELECT },
  professions: { include: { profession: true } },
  services: { where: { isAvailable: true }, select: { price: true, service: { select: { professionId: true } } } },
  serviceAreas: {
    where: { isActive: true },
    include: { city: true, state: true, locality: true },
  },
};

//Best-rated live professionals for any of these cities/trades (either list
//may be empty = no filter on it), skipping ones the visitor already saw.
export async function findRecommendedProfessionals({ cityIds = [], professionIds = [], excludeCodes = [], take }) {
  return prisma.professional.findMany({
    where: {
      status: "ACTIVE",
      ...(cityIds.length > 0 && { serviceAreas: { some: { cityId: { in: cityIds }, isActive: true } } }),
      ...(professionIds.length > 0 && { professions: { some: { professionId: { in: professionIds } } } }),
      ...(excludeCodes.length > 0 && { professionalCode: { notIn: excludeCodes } }),
    },
    orderBy: [{ averageRating: "desc" }, { totalReviews: "desc" }, { publishedAt: "desc" }],
    take,
    include: LIST_INCLUDE,
  });
}

//Live professionals by code (for "Recently viewed")
export async function findActiveProfessionalsByCodes(codes) {
  if (codes.length === 0) return [];
  return prisma.professional.findMany({
    where: { status: "ACTIVE", professionalCode: { in: codes } },
    include: LIST_INCLUDE,
  });
}

export async function findCityNameById(id) {
  return prisma.city.findUnique({ where: { id }, select: { id: true, name: true } });
}

export async function findProfessionNameById(id) {
  return prisma.profession.findUnique({ where: { id }, select: { id: true, name: true } });
}
