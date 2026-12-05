/**
 * ----------------------------------
 * File: get-own-contact-history.service.js
 *
 * Purpose: a customer's own contact history for /my-contacts — which
 * professionals they've unlocked, when, and where. Deduped to one card per
 * professional (most recent reveal) — a professional unlocked again on a
 * later day (credits reset daily) would otherwise show up twice.
 *
 * RESPONSIBILITIES:
 * - List a customer's ContactReveal rows, deduped per professional
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { findContactRevealsByCustomerPhone } from "@/repositories/lead/contact-reveal.repository";

export async function getOwnContactHistory(customerPhone) {
  const reveals = await findContactRevealsByCustomerPhone(customerPhone);

  const seen = new Set();
  const deduped = [];
  for (const reveal of reveals) {
    if (seen.has(reveal.professionalId)) continue;
    seen.add(reveal.professionalId);
    deduped.push(reveal);
  }

  return deduped;
}
