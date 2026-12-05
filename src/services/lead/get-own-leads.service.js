/**
 * ----------------------------------
 * File: get-own-leads.service.js
 *
 * Purpose: show a professional's own leads (self-service)
 *
 * RESPONSIBILITIES:
 * - display leads for one professional
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
import { findLeadsByProfessionalId } from "@/repositories/lead/lead.repository";

export async function getOwnLeads(professionalId, options) {
  return await findLeadsByProfessionalId(professionalId, options);
}
