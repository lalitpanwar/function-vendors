/**
 * -------------------------------------
 * File: visitor-prefs.js
 *
 * Purpose: a visitor's recent activity — which cities and trades they
 * searched/browsed and which profiles they opened — kept in ONE small
 * first-party cookie, so the site can recommend the right professionals
 * without an account, GPS or any server-side tracking.
 *
 * Stored: only ids (city, profession) and public professional codes, most
 * recent first, capped. No names, phone numbers or personal data.
 *
 * Client-safe. `recordVisit` writes the cookie (browser only); the server
 * reads it via lib/visitor-prefs-server.js.
 * -------------------------------------
 */

export const PREFS_COOKIE = "hathodi_recent";
const MAX_AGE_SECONDS = 90 * 24 * 60 * 60;

const LIMITS = { cities: 3, professions: 4, viewed: 10 };

export const EMPTY_PREFS = { cities: [], professions: [], viewed: [] };

const ID = /^[a-z0-9]{8,40}$/i; // cuid ids
const CODE = /^PRF\d{6}$/;

function cleanList(list, pattern, max) {
  return Array.isArray(list) ? [...new Set(list.filter((v) => typeof v === "string" && pattern.test(v)))].slice(0, max) : [];
}

/** Cookie value → { cities, professions, viewed }. Never throws. */
export function parsePrefs(raw) {
  if (!raw) return EMPTY_PREFS;
  try {
    const data = JSON.parse(decodeURIComponent(raw));
    return {
      cities: cleanList(data.c, ID, LIMITS.cities),
      professions: cleanList(data.p, ID, LIMITS.professions),
      viewed: cleanList(data.v, CODE, LIMITS.viewed),
    };
  } catch {
    return EMPTY_PREFS;
  }
}

export function hasPrefs(prefs) {
  return prefs.cities.length > 0 || prefs.professions.length > 0 || prefs.viewed.length > 0;
}

function bump(list, value, max) {
  if (!value) return list;
  return [value, ...list.filter((v) => v !== value)].slice(0, max);
}

/** Add one visit to the front of each list (most recent first). */
export function mergeVisit(prefs, { cityId, professionId, professionalCode } = {}) {
  return {
    cities: bump(prefs.cities, cityId, LIMITS.cities),
    professions: bump(prefs.professions, professionId, LIMITS.professions),
    viewed: bump(prefs.viewed, professionalCode, LIMITS.viewed),
  };
}

function serialize(prefs) {
  return encodeURIComponent(JSON.stringify({ c: prefs.cities, p: prefs.professions, v: prefs.viewed }));
}

function readCookie() {
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${PREFS_COOKIE}=`));
  return match ? match.slice(PREFS_COOKIE.length + 1) : null;
}

/** Browser only: remember a search / page / profile view. */
export function recordVisit(visit) {
  if (typeof document === "undefined") return;
  const next = mergeVisit(parsePrefs(readCookie()), visit);
  document.cookie = `${PREFS_COOKIE}=${serialize(next)}; Max-Age=${MAX_AGE_SECONDS}; Path=/; SameSite=Lax`;
}

/** Browser only: forget everything (the "Clear" link next to Recently viewed). */
export function clearVisits() {
  if (typeof document === "undefined") return;
  document.cookie = `${PREFS_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
}
