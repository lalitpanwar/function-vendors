/**
 * ----------------------------------
 * File: send-customer-otp.action.js
 *
 * Purpose: request an OTP for customer phone login/signup
 *
 * RESPONSIBILITIES:
 * - Validate phone
 * - Refuse a phone that's already registered as Staff or Professional — a
 *   phone number belongs to exactly one account/role type in this system;
 *   letting it also sign in as a Customer would sign them into their real
 *   Staff/Professional session from the marketplace's customer dialog
 * - Generate + store OTP
 * - Flag whether this phone belongs to an existing account, so the caller
 *   (CustomerAuthDialog) knows whether to ask for a name before the OTP step
 *
 * NOTE:
 * No real SMS gateway yet — the plain code is returned in the response so
 * the login form can show/auto-fill it, but ONLY on development / a private
 * hidden deployment (lib/otp-delivery.js). On a live site this refuses.
 *
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { errorResponse } from "@/lib/apiResponse";
import { generateOtp } from "@/services/auth/otp.service";
import { getRequestClient } from "@/lib/request-ip";
import { findUserByPhone } from "@/repositories/user/user.repository";
import { findRolesByUserId } from "@/repositories/user-role/user-role.repository";
import { isProfessional, isStaff } from "@/middleware/role";
import { sendOtpSchema } from "@/validations/auth/send-otp.schema";

export async function sendCustomerOtpAction(phone) {
  const validatedData = sendOtpSchema.safeParse({ phone });
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid phone number.");
  }

  const existingUser = await findUserByPhone(validatedData.data.phone);

  if (existingUser) {
    const roleCodes = (await findRolesByUserId(existingUser.id)).map((userRole) => userRole.role.code);
    if (isStaff(roleCodes) || isProfessional(roleCodes)) {
      return errorResponse(
        "This number is already registered as a staff/professional account. Please use the appropriate login instead.",
        { phone: ["This number belongs to a different account type."] }
      );
    }
  }

  const { ip, userAgent } = await getRequestClient();
  const result = await generateOtp(validatedData.data.phone, "LOGIN", { ipAddress: ip, userAgent });

  if (!result.success) {
    return result;
  }

  return { ...result, data: { ...result.data, isNewUser: !existingUser } };
}
