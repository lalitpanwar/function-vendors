/**
 * ----------------------------------
 * File: reveal-professional-contact.service.js
 *
 * Purpose: OTP-gated phone number reveal for the marketplace — a verified
 * customer phone gets 4 reveal credits per IST calendar day; re-viewing an
 * already-unlocked professional the same day is free.
 *
 * RESPONSIBILITIES:
 * - Check/record today's reveal for (customerPhone, professionalId)
 * - Enforce the daily credit limit
 * - Return the professional's phone once authorized
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { getISTDateOnly } from "@/lib/ist-date";
import {
  countContactRevealsForPhone,
  createContactReveal,
  findContactReveal,
} from "@/repositories/lead/contact-reveal.repository";
import { findProfessionalPhoneById } from "@/repositories/marketplace/professional.repository";

export const DAILY_REVEAL_LIMIT = 4;

export async function revealProfessionalContact(customerPhone, professionalId) {
  const revealDate = getISTDateOnly();

  const existing = await findContactReveal(customerPhone, professionalId, revealDate);
  if (existing) {
    const phone = await findProfessionalPhoneById(professionalId);
    if (!phone) {
      return errorResponse("Professional not found.");
    }
    return successResponse("Contact already unlocked.", { phone });
  }

  const countToday = await countContactRevealsForPhone(customerPhone, revealDate);
  if (countToday >= DAILY_REVEAL_LIMIT) {
    return errorResponse("Your daily credits are over. Wait for next day.");
  }

  const phone = await findProfessionalPhoneById(professionalId);
  if (!phone) {
    return errorResponse("Professional not found.");
  }

  await createContactReveal({ customerPhone, professionalId, revealDate });
  return successResponse("Contact unlocked.", { phone });
}

/**
 * Whether this customer has already unlocked this professional today (IST).
 * Used on page load so the profile shows "unlocked" straight away. The number
 * is returned only for that case: it is the same value a reveal would give.
 */
export async function getTodayRevealStatus(customerPhone, professionalId) {
  const existing = await findContactReveal(customerPhone, professionalId, getISTDateOnly());
  if (!existing) return { unlocked: false, phone: null };

  const phone = await findProfessionalPhoneById(professionalId);
  return { unlocked: Boolean(phone), phone: phone ?? null };
}
