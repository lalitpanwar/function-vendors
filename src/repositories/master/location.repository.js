/**
 * -------------------------------
 * File: location.repository.js
 *
 * Purpose: Database operations for State/City/Locality (read-only, for pickers).
 *
 * RESPONSIBILITIES:
 * - Find States
 * - Find Cities by State
 * - Find Localities by City
 * - Create a Locality (the one piece of location data staff add manually —
 *   States/Cities are seeded, see prisma/seeds/data/states.data.js)
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findStates() {
  return prisma.state.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });
}

export async function findCitiesByStateId(stateId) {
  return prisma.city.findMany({
    where: { stateId, isActive: true },
    orderBy: { name: "asc" },
  });
}

export async function findLocalitiesByCityId(cityId) {
  return prisma.locality.findMany({
    where: { cityId, isActive: true },
    orderBy: { name: "asc" },
  });
}

// City slugs are enforced globally unique at the data level (see
// prisma/seeds/data/cities.data.js) even though the DB constraint is only
// per-state, so a plain findFirst by slug alone is safe here.
export async function findCityBySlug(slug) {
  return prisma.city.findFirst({
    where: { slug, isActive: true },
    include: { state: true },
  });
}

export async function findAllActiveCities() {
  return prisma.city.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: { state: true },
  });
}

// Active cities that at least one ACTIVE professional actually serves — for
// "Popular Cities" links, so they never point at an empty city page.
export async function findCitiesWithActiveProfessionals({ take } = {}) {
  return prisma.city.findMany({
    where: {
      isActive: true,
      professionalServiceAreas: { some: { isActive: true, professional: { status: "ACTIVE" } } },
    },
    orderBy: { name: "asc" },
    take,
  });
}

export async function findLocalityByCityIdAndSlug(cityId, slug) {
  return prisma.locality.findUnique({
    where: { cityId_slug: { cityId, slug } },
  });
}

export async function createLocality(data, client = prisma) {
  return client.locality.create({ data });
}

//All states/cities/localities in one go — the dataset is small (master data,
//not user-generated), so a client-side cascading picker can just filter this
//instead of round-tripping per selection.
export async function findAllLocationData() {
  const [states, cities, localities] = await Promise.all([
    prisma.state.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.locality.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);
  return { states, cities, localities };
}
