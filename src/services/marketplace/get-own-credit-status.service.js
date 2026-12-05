/**
 * ----------------------------------
 * File: get-own-credit-status.service.js
 *
 * Purpose: how many of a customer's daily reveal credits are used/left
 * today — shown in the marketplace header and on /my-contacts.
 *
 * RESPONSIBILITIES:
 * - Count today's reveals for a customer phone against the daily limit
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { getISTDateOnly } from "@/lib/ist-date";
import { countContactRevealsForPhone } from "@/repositories/lead/contact-reveal.repository";
import { DAILY_REVEAL_LIMIT } from "@/services/marketplace/reveal-professional-contact.service";

export async function getOwnCreditStatus(customerPhone) {
  const used = await countContactRevealsForPhone(customerPhone, getISTDateOnly());
  return {
    used,
    remaining: Math.max(DAILY_REVEAL_LIMIT - used, 0),
    limit: DAILY_REVEAL_LIMIT,
  };
}
