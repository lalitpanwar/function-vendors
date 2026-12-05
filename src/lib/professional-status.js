/**
 * -------------------------------------
 * File: professional-status.js
 *
 * Purpose: single source of truth for ProfessionalStatus enum -> display label,
 * used by both staff (verification/detail pages) and self-service
 * (dashboard/profile) professional views.
 *
 * Client-safe — no DB access, no auth().
 * -------------------------------------
 */

export const PROFESSIONAL_STATUS_LABEL = {
  PENDING: "Pending",
  ACTIVE: "Active",
  REJECTED: "Rejected",
  SUSPENDED: "Suspended",
  BLOCKED: "Blocked",
};
