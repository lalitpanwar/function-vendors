/**
 * ----------------------------------
 * File: update-professional-status.service.js
 *
 * Purpose: change a professional's ongoing status (Reactivate / Suspend /
 * Block / Unblock) — separate from the one-time PENDING -> ACTIVE|REJECTED
 * verification decision. Block works from any status so spam signups can
 * be stopped before verification (see data/professional-status.js).
 *
 * RESPONSIBILITIES:
 * - Validate Professional exists
 * - Validate the action is allowed from the current status
 * - Update Professional's status
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { getProfessionalStatusActions, resolveProfessionalStatusAction } from "@/data/professional-status";
import { findProfessionalById, updateProfessionalStatus } from "@/repositories/professional/professional.repository";

const ACTION_MESSAGE = {
  REACTIVATE: "Professional reactivated.",
  SUSPEND: "Professional suspended.",
  BLOCK: "Professional blocked — hidden from customers and can't log in.",
  UNBLOCK: "Professional unblocked.",
};

export async function changeProfessionalStatus(professionalId, action) {
  const professional = await findProfessionalById(professionalId);
  if (!professional) {
    return errorResponse("Professional not found.");
  }

  if (!getProfessionalStatusActions(professional.status).includes(action)) {
    return errorResponse(`This action isn't available for a ${professional.status.toLowerCase()} professional.`);
  }

  const status = resolveProfessionalStatusAction(action, !!professional.publishedAt);
  const updated = await updateProfessionalStatus(professionalId, status);
  const message =
    action === "UNBLOCK" && status === "PENDING"
      ? "Professional unblocked — back in verification."
      : ACTION_MESSAGE[action];
  return successResponse(message, updated);
}
