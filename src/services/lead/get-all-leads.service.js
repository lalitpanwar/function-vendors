/**
 * ----------------------------------
 * File: get-all-leads.service.js
 *
 * Purpose: show all leads (staff monitoring)
 *
 * RESPONSIBILITIES:
 * - display all leads
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
import { findLeads } from "@/repositories/lead/lead.repository";

export async function getAllLeads() {
  return await findLeads();
}
