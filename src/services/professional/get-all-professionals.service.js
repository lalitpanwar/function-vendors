/**
 * ----------------------------------
 * File: get-all-professionals.service.js
 *
 * Purpose: show all professionals
 *
 * RESPONSIBILITIES:
 * - display all professionals
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
import { findProfessionals } from "@/repositories/professional/professional.repository";

export async function getAllProfessionals() {
  return await findProfessionals();
}
