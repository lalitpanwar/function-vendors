/**
 * ----------------------------------
 * File: update-professional-status.action.js
 *
 * Purpose: change a professional's ongoing status (Reactivate / Suspend /
 * Block / Unblock), from the list page's row actions
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Professional Status
 * - Revalidate Professionals List + Detail Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { revalidateMarketplace } from "@/lib/marketplace-cache";
import { errorResponse } from "@/lib/apiResponse";
import { requirePermission } from "@/lib/rbac";
import { changeProfessionalStatus } from "@/services/professional/update-professional-status.service";
import { updateProfessionalStatusSchema } from "@/validations/professional/update-professional-status.schema";
import { ROUTES } from "@/lib/routes";
import { logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function updateProfessionalStatusAction(professionalId, action) {
  const denied = await requirePermission("MANAGE_PROFESSIONAL_STATUS");
  if (denied) return denied;

  const validatedData = updateProfessionalStatusSchema.safeParse({ action });
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid data.");
  }

  const result = await changeProfessionalStatus(professionalId, validatedData.data.action);

  if (result.success) {
    await logProfessionalActivity(professionalId, "STATUS_CHANGED", `${validatedData.data.action.charAt(0)}${validatedData.data.action.slice(1).toLowerCase()} → ${result.data.status}`, { action: validatedData.data.action, status: result.data.status });
    revalidatePath(ROUTES.manage.professionalDetail(professionalId));
    revalidatePath(ROUTES.manage.professionals);
    // Going live / off the site must show on the marketplace right away.
    revalidateMarketplace();
  }

  return result;
}
