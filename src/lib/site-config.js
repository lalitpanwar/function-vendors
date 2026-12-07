/**
 * Site-wide contact settings. The site name, tagline and SEO defaults live in
 * lib/seo.js. Client-safe (NEXT_PUBLIC_* is inlined at build time).
 */

// Digits with country code, e.g. 919876543210. Used for "message us" links.
// Shown on the Contact and Privacy pages when set.
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "";

export const SUPPORT_WHATSAPP = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "").replace(/\D/g, "");
