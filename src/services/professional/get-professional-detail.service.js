/**
 * ----------------------------------
 * File: get-professional-detail.service.js
 *
 * Purpose: show one professional's full profile (for the detail/verification page)
 *
 * RESPONSIBILITIES:
 * - Find Professional by id, with all related data
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { findProfessionalById } from "@/repositories/professional/professional.repository";

export async function getProfessionalDetail(id) {
  return findProfessionalById(id);
}
