/**
 * ----------------------------------
 * File: update-own-professional-address.action.js
 *
 * Purpose: a Professional saves their own address, from their dashboard
 *
 * RESPONSIBILITIES:
 * - Require the acting user owns this Professional record
 * - Validate Data
 * - Update Address
 * - Revalidate Dashboard
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { requireOwnProfessional } from "@/lib/own-professional";
import { updateProfessionalAddress } from "@/services/professional/update-professional-address.service";
import { professionalAddressSchema } from "@/validations/professional/professional-address.schema";
import { ROUTES } from "@/lib/routes";
import { logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function updateOwnProfessionalAddressAction(professionalId, previousState, formData) {
  const { denied } = await requireOwnProfessional(professionalId);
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
    revalidatePath(ROUTES.professional.overview);
    revalidatePath(ROUTES.professional.profile);
  }

  return result;
}
