/**
 * ----------------------------------
 * File: get-professional-detail.service.js
 *
 * Purpose: one professional's public profile — returns null unless they're
 * ACTIVE, so a guessed/stale professionalCode can't leak a non-live profile
 *
 * RESPONSIBILITIES:
 * - Find Professional by code (public detail)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { findActiveProfessionalByCode } from "@/repositories/marketplace/professional.repository";

export async function getProfessionalDetail(professionalCode) {
  return findActiveProfessionalByCode(professionalCode);
}
