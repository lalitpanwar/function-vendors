/**
 * ----------------------------------
 * File: request-contact-reveal.action.js
 *
 * Purpose: reveal a professional's phone for an already-verified customer
 * (i.e. one who has a session from CustomerAuthDialog or a previous reveal
 * today) — no form involved, just an id in, a result out.
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { auth } from "@/auth";
import { isCustomer } from "@/middleware/role";
import { revealProfessionalContact } from "@/services/marketplace/reveal-professional-contact.service";
import { idSchema, parseArgs } from "@/validations/common/action-args.schema";

export async function requestContactRevealAction(professionalId) {
  const session = await auth();
  const roles = session?.user?.roles ?? [];

  if (!session || !isCustomer(roles)) {
    return { needsVerification: true };
  }

  const { denied: invalid } = parseArgs(idSchema, professionalId);
  if (invalid) return { revealed: false, message: invalid.message, phone: null };

  const result = await revealProfessionalContact(session.user.phone, professionalId);
  return { revealed: result.success, message: result.message, phone: result.data?.phone ?? null };
}
