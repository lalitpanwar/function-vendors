/**
 * ----------------------------------
 * File: verify-professional.service.js
 *
 * Purpose: a Verifier's decision on a pending professional profile, after a
 * video or audio call to confirm their identity — on video, by seeing a
 * document (Aadhaar / Voter ID / Driving License); on audio, by the
 * professional correctly stating their own name and address. Always leaves
 * a remark explaining the decision.
 *
 * RESPONSIBILITIES:
 * - Validate Professional Exists and is PENDING
 * - Validate decision (ACTIVE or REJECTED), call type, and that a remark was given
 * - Update Professional's status + verification fields
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findProfessionalById, updateProfessionalVerification } from "@/repositories/professional/professional.repository";

const VERIFICATION_DECISIONS = ["ACTIVE", "REJECTED"];
const CALL_TYPES = ["VIDEO", "AUDIO"];
const DOCUMENT_TYPES = ["AADHAAR", "VOTER_ID", "DRIVING_LICENSE"];

export async function verifyProfessional(
  professionalId,
  decision,
  { callType, documentType, nameAddressConfirmed, remarks },
  verifiedByEmployeeId
) {
  if (!VERIFICATION_DECISIONS.includes(decision)) {
    return errorResponse("Invalid decision.");
  }

  if (!CALL_TYPES.includes(callType)) {
    return errorResponse("Select whether this was a video or audio call.");
  }

  if (!remarks || !remarks.trim()) {
    return errorResponse("A remark is required when verifying a professional.", {
      remarks: ["Explain why this profile was approved or rejected."],
    });
  }

  if (decision === "ACTIVE") {
    if (callType === "VIDEO" && !DOCUMENT_TYPES.includes(documentType)) {
      return errorResponse("Select which document you verified on the call.");
    }
    if (callType === "AUDIO" && nameAddressConfirmed !== true) {
      return errorResponse("Confirm the professional correctly stated their name and address before approving.");
    }
  }

  const professional = await findProfessionalById(professionalId);
  if (!professional) {
    return errorResponse("Professional not found.");
  }

  if (professional.status !== "PENDING") {
    return errorResponse(`This professional is already ${professional.status.toLowerCase()} — nothing to verify.`);
  }

  const updated = await updateProfessionalVerification(professionalId, {
    status: decision,
    verifiedByEmployeeId,
    verifiedAt: new Date(),
    verificationRemarks: remarks.trim(),
    verificationCallType: callType,
    verificationDocumentType: callType === "VIDEO" ? documentType : null,
    nameAddressConfirmed: callType === "AUDIO" ? !!nameAddressConfirmed : false,
    publishedAt: decision === "ACTIVE" ? new Date() : null,
  });

  return successResponse(
    decision === "ACTIVE" ? "Professional approved and published." : "Professional rejected.",
    updated
  );
}
