/**
 * -------------------------------------
 * File: rate-limit.js
 *
 * Purpose: tiny fixed-window counter for abuse limits that don't need to
 * survive a restart (e.g. failed staff logins). In-memory, so — like
 * src/middleware/anti-scraping.js — it's per Node process; move it to
 * Redis/Upstash if the app ever runs on several instances.
 *
 * Server-only.
 * -------------------------------------
 */

const buckets = new Map();

function current(key, windowMs) {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now - entry.start > windowMs) return { count: 0, start: now };
  return entry;
}

/** Has `key` already used up `limit` hits in the current window? */
export function isLimited(key, limit, windowMs) {
  return current(key, windowMs).count >= limit;
}

/** Count one hit against `key`. */
export function hit(key, windowMs) {
  const entry = current(key, windowMs);
  buckets.set(key, { count: entry.count + 1, start: entry.start });
}

export function reset(key) {
  buckets.delete(key);
}

// Keep the map from growing forever on a long-running server.
const SWEEP_MS = 10 * 60 * 1000;
setInterval(() => {
  const cutoff = Date.now() - 60 * 60 * 1000;
  for (const [key, entry] of buckets) if (entry.start < cutoff) buckets.delete(key);
}, SWEEP_MS).unref?.();
