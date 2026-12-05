/**
 * ----------------------------------
 * File: get-cities-index.service.js
 *
 * Purpose: the /cities browse index — every active city, grouped by state.
 *
 * RESPONSIBILITIES:
 * - List all active cities grouped by state
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { findAllActiveCities } from "@/repositories/master/location.repository";

export async function getCitiesIndex() {
  const cities = await findAllActiveCities();

  const stateById = new Map();
  for (const city of cities) {
    const entry = stateById.get(city.stateId) ?? { state: city.state, cities: [] };
    entry.cities.push(city);
    stateById.set(city.stateId, entry);
  }

  return [...stateById.values()].sort((a, b) => a.state.name.localeCompare(b.state.name));
}
