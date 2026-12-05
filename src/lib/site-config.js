/**
 * -------------------------------------
 * File: site-config.js
 *
 * Purpose: launch switches that change what the public site offers.
 *
 * PROFESSIONAL_SIGNUP_ENABLED — can a professional create their OWN account
 * with a mobile OTP? Off by default: sign-up needs a real SMS gateway (the
 * OTP costs money per message and, without one, can't be delivered safely),
 * so for now staff add professionals from the dashboard. Flip with
 * NEXT_PUBLIC_PROFESSIONAL_SIGNUP=true once SMS is live.
 *
 * SUPPORT_WHATSAPP — optional number (digits with country code, e.g.
 * 919876543210) for "want to be listed? message us" while sign-up is off.
 *
 * Client-safe (NEXT_PUBLIC_* is inlined at build time).
 * -------------------------------------
 */

export const PROFESSIONAL_SIGNUP_ENABLED = process.env.NEXT_PUBLIC_PROFESSIONAL_SIGNUP === "true";

export const SUPPORT_WHATSAPP = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "").replace(/\D/g, "");

export const SIGNUP_CLOSED_MESSAGE =
  "New professional registration is by invitation for now — our team adds professionals after a verification call. Please contact the Hathodi team to be listed.";

/** WhatsApp link asking to be listed, or null when no number is configured. */
export function getListMeHref() {
  if (!SUPPORT_WHATSAPP) return null;
  const text = encodeURIComponent("Hello Hathodi, I'm a professional and I'd like to be listed on your platform.");
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${text}`;
}
