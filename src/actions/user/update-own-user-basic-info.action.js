/**
 * ----------------------------------
 * File: update-own-user-basic-info.action.js
 *
 * Purpose: a signed-in user edits their own name/email/phone from the
 * shared ProfileCard, used identically by staff and professional accounts.
 *
 * RESPONSIBILITIES:
 * - Require the acting user owns this User record
 * - Validate Data
 * - Update Profile
 * - Revalidate the page that requested it
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { requireOwnUser } from "@/lib/own-user";
import { updateOwnUserBasicInfo } from "@/services/user/update-own-user-basic-info.service";
import { updateOwnUserBasicInfoSchema } from "@/validations/user/update-own-user-basic-info.schema";

export async function updateOwnUserBasicInfoAction(userId, revalidatePathValue, previousState, formData) {
  const denied = await requireOwnUser(userId);
  if (denied) return denied;

  const data = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
  };

  const validatedData = updateOwnUserBasicInfoSchema.safeParse(data);
  if (!validatedData.success) {
    return validationResponse(getValidationErrors(validatedData.error));
  }

  const result = await updateOwnUserBasicInfo(userId, validatedData.data);

  if (result.success && revalidatePathValue) {
    revalidatePath(revalidatePathValue);
  }

  return result;
}
