/**
 * ----------------------------------
 * File: update-professional-address.action.js
 *
 * Purpose: save a professional's address via form
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Address
 * - Revalidate Professional Detail Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { requirePermission } from "@/lib/rbac";
import { updateProfessionalAddress } from "@/services/professional/update-professional-address.service";
import { professionalAddressSchema } from "@/validations/professional/professional-address.schema";
import { ROUTES } from "@/lib/routes";
import { logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function updateProfessionalAddressAction(professionalId, previousState, formData) {
  const denied = await requirePermission("MANAGE_PROFESSIONALS");
  if (denied) return denied;

  const data = {
    stateId: formData.get("stateId"),
    cityId: formData.get("cityId"),
    localityId: formData.get("localityId"),
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2"),
    landmark: formData.get("landmark"),
    pincode: formData.get("pincode"),
  };

  const validatedData = professionalAddressSchema.safeParse(data);
  if (!validatedData.success) {
    return validationResponse(getValidationErrors(validatedData.error));
  }

  const result = await updateProfessionalAddress(professionalId, validatedData.data);

  if (result.success) {
    await logProfessionalActivity(professionalId, "ADDRESS_UPDATED", `Address: ${[validatedData.data.addressLine1, validatedData.data.pincode].filter(Boolean).join(", ")}`);
    revalidatePath(ROUTES.manage.professionalDetail(professionalId));
  }

  return result;
}
