/**
 * -------------------------------------------------------------
 * File: anti-scraping.js
 *
 * Purpose: interim protection for the marketplace's public pages (profession
 * listings, city pages, professional profiles) against bulk scraping — this
 * is a stop-gap until the real SMS gateway is wired up (a few days out),
 * which will make the phone-reveal OTP+credit gate itself a strong barrier.
 * Until then, all the *rest* of a profile (name, bio, services, prices,
 * areas) sits in plain HTML with no gate at all — this file is what protects
 * that.
 *
 * RESPONSIBILITIES:
 * - Recognize known scraping-tool User-Agents and block them
 * - Recognize known-good bots (search engines, link-preview crawlers) and
 *   always let them through unmetered — never rate-limit or block these,
 *   the whole SEO structure built for this app depends on them
 * - Per-IP request rate limiting for everyone else
 *
 * NOTE: In-memory only (a plain Map) — fine for a single Node process; if
 * this app ever runs multiple instances behind a load balancer, swap this
 * for a shared store (e.g. Redis/Upstash) since each instance would
 * otherwise track its own counts independently.
 * -------------------------------------------------------------
 */

// Real search-engine and link-preview crawlers — always allowed through,
// unmetered. Blocking/limiting these would break indexing and WhatsApp/social
// link previews, which this app depends on.
const ALLOWED_BOT_PATTERNS = [
  /googlebot/i,
  /bingbot/i,
  /duckduckbot/i,
  /slurp/i,
  /baiduspider/i,
  /yandexbot/i,
  /applebot/i,
  /facebookexternalhit/i,
  /twitterbot/i,
  /linkedinbot/i,
  /whatsapp/i,
  /telegrambot/i,
];

// Default User-Agents of common scraping libraries/tools, plus a missing
// User-Agent entirely — a real browser always sends one, a quick scraping
// script often doesn't bother.
const BLOCKED_UA_PATTERNS = [
  /python-requests/i,
  /scrapy/i,
  /curl\//i,
  /wget/i,
  /go-http-client/i,
  /okhttp/i,
  /axios\/\d/i,
  /node-fetch/i,
  /^$/,
];

export function isAllowedBot(userAgent) {
  return ALLOWED_BOT_PATTERNS.some((pattern) => pattern.test(userAgent));
}

export function isBlockedScraper(userAgent) {
  return BLOCKED_UA_PATTERNS.some((pattern) => pattern.test(userAgent));
}

export function getClientIp(request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

const RATE_LIMIT_WINDOW_MS = 60_000;
// Two budgets per IP. Full page loads are what a scraper needs, so they get
// the tight one. Next.js also fetches RSC payloads in the background —
// prefetching every visible <Link> (a listing page alone has 20+) and on
// client-side navigation — so those get a much larger allowance; counting
// them against the page budget locked real visitors out within seconds.
// Both are generous enough for many people sharing one mobile-network IP.
const PAGE_LIMIT_PER_MINUTE = 120;
const RSC_LIMIT_PER_MINUTE = 600;

/** Is this one of Next.js's background RSC requests (prefetch / client navigation)? */
export function isRscRequest(request) {
  return (
    request.headers.get("rsc") === "1" ||
    request.headers.has("next-router-prefetch") ||
    request.nextUrl?.searchParams?.has("_rsc")
  );
}
const requestCounts = new Map();

// Cheap, bounded cleanup — sweep expired entries every so often instead of
// letting one-time visitors' entries sit in memory forever.
let requestsSinceCleanup = 0;
function cleanupIfNeeded() {
  requestsSinceCleanup += 1;
  if (requestsSinceCleanup < 500) return;
  requestsSinceCleanup = 0;
  const now = Date.now();
  for (const [ip, entry] of requestCounts) {
    if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS) requestCounts.delete(ip);
  }
}

export function isRateLimited(ip, { rsc = false } = {}) {
  cleanupIfNeeded();
  const key = `${ip}:${rsc ? "rsc" : "page"}`;
  const limit = rsc ? RSC_LIMIT_PER_MINUTE : PAGE_LIMIT_PER_MINUTE;
  const now = Date.now();
  const entry = requestCounts.get(key);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    requestCounts.set(key, { count: 1, windowStart: now });
    return false;
  }

  entry.count += 1;
  return entry.count > limit;
}
