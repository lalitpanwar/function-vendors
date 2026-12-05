/**
 * ----------------------------------
 * File: get-contact-reveal-status.action.js
 *
 * Purpose: on a profile page, tell a signed-in customer whether they already
 * unlocked this professional's number today, so the page can show
 * "unlocked" (and dial directly) instead of "Unlock". Anonymous and
 * non-customer visitors always get { unlocked: false }.
 * ----------------------------------
 */
"use server";

import { auth } from "@/auth";
import { isCustomer } from "@/middleware/role";
import { getTodayRevealStatus } from "@/services/marketplace/reveal-professional-contact.service";
import { idSchema, parseArgs } from "@/validations/common/action-args.schema";

export async function getContactRevealStatusAction(professionalId) {
  const session = await auth();
  const roles = session?.user?.roles ?? [];
  if (!session || !isCustomer(roles)) return { unlocked: false, phone: null };

  const { denied: invalid } = parseArgs(idSchema, professionalId);
  if (invalid) return { unlocked: false, phone: null };

  return getTodayRevealStatus(session.user.phone, professionalId);
}
