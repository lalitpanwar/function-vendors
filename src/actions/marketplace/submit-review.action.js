/**
 * ----------------------------------
 * File: submit-review.action.js
 *
 * Purpose: a signed-in customer rates (or edits their rating of) a
 * professional they've contacted.
 *
 * RESPONSIBILITIES:
 * - Require a customer session (else ask the client to verify via OTP)
 * - Validate rating (1–5) + optional text
 * - Submit, then refresh marketplace data so the new rating shows at once
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { auth } from "@/auth";
import { validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { revalidateMarketplace } from "@/lib/marketplace-cache";
import { isCustomer } from "@/middleware/role";
import { submitReview } from "@/services/review/professional-review.service";
import { submitReviewSchema } from "@/validations/marketplace/submit-review.schema";

export async function submitReviewAction(professionalId, input) {
  const session = await auth();
  if (!session || !isCustomer(session.user?.roles ?? [])) {
    return { success: false, needsVerification: true, message: "Please verify your number to leave a review." };
  }

  const parsed = submitReviewSchema.safeParse(input);
  if (!parsed.success) {
    return validationResponse(getValidationErrors(parsed.error));
  }

  const result = await submitReview(
    { userId: session.user.id, phone: session.user.phone },
    professionalId,
    parsed.data
  );

  if (result.success) {
    revalidateMarketplace();
  }

  return result;
}
