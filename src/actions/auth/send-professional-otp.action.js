/**
 * ----------------------------------
 * File: send-professional-otp.action.js
 *
 * Purpose: request an OTP for professional phone login/signup
 *
 * RESPONSIBILITIES:
 * - Validate phone
 * - Refuse a phone that's already registered as Staff or Customer — a phone
 *   number belongs to exactly one account/role type in this system; letting
 *   it also sign in as a Professional would sign them into their real
 *   Staff/Customer session from the professional login page
 * - Generate + store OTP
 *
 * NOTE:
 * No real SMS gateway yet — the plain code is returned in the response so
 * the login form can show/auto-fill it. Remove that once SMS is wired up.
 *
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { errorResponse } from "@/lib/apiResponse";
import { generateOtp } from "@/services/auth/otp.service";
import { getRequestClient } from "@/lib/request-ip";
import { findProfessionalByUserId } from "@/repositories/professional/professional.repository";
import { findUserByPhone } from "@/repositories/user/user.repository";
import { findRolesByUserId } from "@/repositories/user-role/user-role.repository";
import { isCustomer, isStaff } from "@/middleware/role";
import { sendOtpSchema } from "@/validations/auth/send-otp.schema";
import { PROFESSIONAL_SIGNUP_ENABLED, SIGNUP_CLOSED_MESSAGE } from "@/lib/site-config";

export async function sendProfessionalOtpAction(phone) {
  const validatedData = sendOtpSchema.safeParse({ phone });
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid phone number.");
  }

  const existingUser = await findUserByPhone(validatedData.data.phone);

  // Sign-up is closed: only numbers staff already added can continue. Refusing
  // here (before generating an OTP) also means no SMS is ever spent on strangers.
  if (!existingUser && !PROFESSIONAL_SIGNUP_ENABLED) {
    return errorResponse(SIGNUP_CLOSED_MESSAGE, { phone: ["Not registered."] });
  }

  if (existingUser) {
    const roleCodes = (await findRolesByUserId(existingUser.id)).map((userRole) => userRole.role.code);
    if (isStaff(roleCodes) || isCustomer(roleCodes)) {
      return errorResponse(
        "This number is already registered as a staff/customer account. Please use the appropriate login instead.",
        { phone: ["This number belongs to a different account type."] }
      );
    }
    // A blocked (e.g. spam) professional can't sign back in — say so up
    // front instead of sending an OTP that will be refused anyway.
    const professional = await findProfessionalByUserId(existingUser.id);
    if (professional?.status === "BLOCKED" || !existingUser.isActive) {
      return errorResponse("This account has been blocked. Please contact Hathodi support.", {
        phone: ["This account is blocked."],
      });
    }
  }

  const { ip, userAgent } = await getRequestClient();
  return generateOtp(validatedData.data.phone, "LOGIN", { ipAddress: ip, userAgent });
}
