/**
 * ----------------------------------
 * File: staff-account.action.js
 *
 * Purpose: staff account security — forgot password, reset password,
 * change password, and (re)sending the email-verification link.
 *
 * RESPONSIBILITIES:
 * - Validate input (Zod), rate-limit by email/IP/user
 * - Call staff-account-email.service, redirect/sign out where needed
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth, signOut } from "@/auth";
import { errorResponse, validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { hit, isLimited } from "@/lib/rate-limit";
import { currentUserHasPermission, getLiveAccess } from "@/lib/rbac";
import { getRequestClient } from "@/lib/request-ip";
import { ROUTES } from "@/lib/routes";
import { isStaff } from "@/middleware/role";
import { findEmployeeById } from "@/repositories/employee/employee.repository";
import {
  changeStaffPassword,
  requestStaffPasswordReset,
  resetStaffPassword,
  sendStaffVerificationEmail,
} from "@/services/auth/staff-account-email.service";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/validations/auth/password.schema";
import { idSchema, parseArgs } from "@/validations/common/action-args.schema";

const WINDOW_MS = 15 * 60 * 1000;
const TOO_MANY = "Too many attempts. Please wait 15 minutes and try again.";

/** Count one attempt against each key; true if any key is over its limit. */
function overLimit(keys) {
  if (keys.some(([key, limit]) => isLimited(key, limit, WINDOW_MS))) return true;
  keys.forEach(([key]) => hit(key, WINDOW_MS));
  return false;
}

// ---------- forgot password ----------

export async function forgotPasswordAction(previousState, formData) {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { ...validationResponse(getValidationErrors(parsed.error)), values: { email: formData.get("email") } };
  }

  const { ip } = await getRequestClient();
  if (overLimit([[`forgot:email:${parsed.data.email}`, 3], [`forgot:ip:${ip}`, 10]])) {
    return errorResponse(TOO_MANY);
  }

  try {
    return await requestStaffPasswordReset(parsed.data.email);
  } catch (error) {
    console.error("Password reset email failed:", error?.message ?? error);
    return errorResponse("We couldn't send the email right now. Please try again in a few minutes.");
  }
}

// ---------- reset password (from the emailed link) ----------

export async function resetPasswordAction(previousState, formData) {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return validationResponse(getValidationErrors(parsed.error));
  }

  const { ip } = await getRequestClient();
  if (overLimit([[`reset:ip:${ip}`, 10]])) return errorResponse(TOO_MANY);

  const result = await resetStaffPassword(parsed.data.token, parsed.data.password);
  if (!result.success) return result;
  redirect(`${ROUTES.auth.loginOffice}?notice=reset`);
}

// ---------- change password (signed in) ----------

export async function changePasswordAction(previousState, formData) {
  const session = await auth();
  const { roles } = await getLiveAccess();
  if (!session?.user?.id || !isStaff(roles)) {
    return errorResponse("Please sign in again.");
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return validationResponse(getValidationErrors(parsed.error));
  }

  if (overLimit([[`change-password:${session.user.id}`, 5]])) return errorResponse(TOO_MANY);

  const result = await changeStaffPassword(session.user.id, parsed.data.currentPassword, parsed.data.newPassword);
  if (!result.success) return result;

  // Every session (this one included) was issued before the change — sign
  // out cleanly and come back with the new password.
  await signOut({ redirectTo: `${ROUTES.auth.loginOffice}?notice=changed` });
}

// ---------- email verification ----------

/** Send the verification link to the signed-in staff member's own email. */
export async function resendOwnVerificationAction() {
  const session = await auth();
  const { roles } = await getLiveAccess();
  if (!session?.user?.id || !isStaff(roles)) return errorResponse("Please sign in again.");
  if (overLimit([[`verify-email:${session.user.id}`, 3]])) return errorResponse(TOO_MANY);

  try {
    return await sendStaffVerificationEmail(session.user.id);
  } catch (error) {
    console.error("Verification email failed:", error?.message ?? error);
    return errorResponse("We couldn't send the email right now. Please try again later.");
  }
}

/** Admin: send the verification link to an employee. */
export async function sendEmployeeVerificationAction(employeeId) {
  if (!(await currentUserHasPermission("MANAGE_EMPLOYEES"))) {
    return errorResponse("You don't have permission to do this.");
  }
  const { denied: invalid } = parseArgs(idSchema, employeeId);
  if (invalid) return invalid;

  const employee = await findEmployeeById(employeeId);
  if (!employee) return errorResponse("Employee not found.");
  if (overLimit([[`verify-email:${employee.userId}`, 3]])) return errorResponse(TOO_MANY);

  try {
    const result = await sendStaffVerificationEmail(employee.userId);
    revalidatePath(ROUTES.manage.employeeDetail(employeeId));
    return result;
  } catch (error) {
    console.error("Verification email failed:", error?.message ?? error);
    return errorResponse("We couldn't send the email right now. Please try again later.");
  }
}
