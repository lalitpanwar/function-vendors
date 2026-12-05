/**
 * ----------------------------------
 * File: send-professional-notification.action.js
 *
 * Purpose: a staff member sends a professional an in-app message from their
 * profile in the manage panel (shows up in the professional's bell).
 *
 * NOTE:
 * No Prisma queries here. Allowed for staff who manage professionals OR
 * verify them — verifiers are the ones chasing incomplete profiles and
 * missed calls.
 * ----------------------------------
 */
"use server";

import { errorResponse, validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { currentUserHasPermission } from "@/lib/rbac";
import { sendNotificationToProfessional } from "@/services/notification/notification.service";
import { sendNotificationSchema } from "@/validations/notification/send-notification.schema";
import { logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function sendProfessionalNotificationAction(professionalId, input) {
  const allowed =
    (await currentUserHasPermission("MANAGE_PROFESSIONALS")) ||
    (await currentUserHasPermission("VERIFY_PROFESSIONALS"));
  if (!allowed) {
    return errorResponse("You don't have permission to do this.");
  }

  const parsed = sendNotificationSchema.safeParse(input);
  if (!parsed.success) {
    return validationResponse(getValidationErrors(parsed.error));
  }

  const result = await sendNotificationToProfessional(professionalId, parsed.data);
  if (result.success) {
    await logProfessionalActivity(professionalId, "NOTIFICATION_SENT", `Notification sent: ${parsed.data.title}`);
  }
  return result;
}
