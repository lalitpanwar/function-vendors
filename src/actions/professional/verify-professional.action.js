/**
 * ----------------------------------
 * File: verify-professional.action.js
 *
 * Purpose: a Verifier's approve/reject decision on a pending professional
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Identify the acting employee (session -> Employee)
 * - Verify Professional
 * - Revalidate Professionals List + Detail Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { revalidateMarketplace } from "@/lib/marketplace-cache";
import { auth } from "@/auth";
import { errorResponse } from "@/lib/apiResponse";
import { requirePermission } from "@/lib/rbac";
import { findEmployeeByUserID } from "@/repositories/employee/employee.repository";
import { verifyProfessional } from "@/services/professional/verify-professional.service";
import { verifyProfessionalSchema } from "@/validations/professional/verify-professional.schema";
import { ROUTES } from "@/lib/routes";
import { logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function verifyProfessionalAction(professionalId, decision, callDetails) {
  const denied = await requirePermission("VERIFY_PROFESSIONALS");
  if (denied) return denied;

  const validatedData = verifyProfessionalSchema.safeParse({ decision, ...callDetails });
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid data.");
  }

  const session = await auth();

  const actingEmployee = await findEmployeeByUserID(session.user.id);
  if (!actingEmployee) {
    return errorResponse("Only staff with an employee record can verify professionals.");
  }

  const { decision: validatedDecision, ...validatedCallDetails } = validatedData.data;

  const result = await verifyProfessional(professionalId, validatedDecision, validatedCallDetails, actingEmployee.id);

  if (result.success) {
    await logProfessionalActivity(
      professionalId,
      "VERIFIED",
      `${validatedDecision === "ACTIVE" ? "Approved & published" : "Rejected"} after ${validatedCallDetails.callType === "VIDEO" ? "video" : "audio"} call — ${validatedCallDetails.remarks}`,
      { decision: validatedDecision, callType: validatedCallDetails.callType }
    );
    revalidatePath(ROUTES.manage.professionalDetail(professionalId));
    revalidatePath(ROUTES.manage.professionals);
    // Going live / off the site must show on the marketplace right away.
    revalidateMarketplace();
  }

  return result;
}
