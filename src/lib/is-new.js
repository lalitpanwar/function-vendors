/**
 * -------------------------------------
 * File: is-new.js
 *
 * Purpose: one rule for the "New" badge, so the website and the dashboard
 * agree on what "new" means.
 *   - Website: a professional live (published) for less than 14 days.
 *   - Dashboard: a profile created in the last 7 days.
 *
 * Client-safe — pure functions. Call them while preparing data (server
 * components / formatters), not inside client render.
 * -------------------------------------
 */

export const NEW_ON_SITE_DAYS = 14;
export const NEW_IN_DASHBOARD_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Was `date` (Date or ISO string) within the last `days` days? */
export function isNewSince(date, days, now = Date.now()) {
  if (!date) return false;
  const time = new Date(date).getTime();
  return Number.isFinite(time) && now - time < days * DAY_MS;
}

/** Public "New" — counts from going live (publishedAt), else from sign-up. */
export function isNewOnSite(professional, now) {
  return isNewSince(professional?.publishedAt ?? professional?.createdAt, NEW_ON_SITE_DAYS, now);
}
