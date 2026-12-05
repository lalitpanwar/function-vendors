/**
 * ----------------------------------
 * File: set-review-visibility.action.js
 *
 * Purpose: staff hide (or un-hide) a customer review — e.g. abusive or
 * clearly fake text. Hidden reviews stop counting toward the rating.
 *
 * NOTE:
 * No Prisma queries here. Gated by APPROVE_REVIEWS: only staff with that
 * permission (full-access roles) approve or hide a review.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { revalidateMarketplace } from "@/lib/marketplace-cache";
import { requirePermission } from "@/lib/rbac";
import { ROUTES } from "@/lib/routes";
import { changeReviewVisibility } from "@/services/review/professional-review.service";
import { z } from "zod";
import { idSchema, booleanSchema, parseArgs } from "@/validations/common/action-args.schema";

export async function setReviewVisibilityAction(reviewId, visible) {
  const denied = await requirePermission("APPROVE_REVIEWS");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ reviewId: idSchema, visible: booleanSchema }), {
    reviewId,
    visible,
  });
  if (invalid) return invalid;

  const result = await changeReviewVisibility(reviewId, visible);

  if (result.success) {
    revalidatePath(ROUTES.manage.reviews);
    revalidateMarketplace();
  }

  return result;
}
