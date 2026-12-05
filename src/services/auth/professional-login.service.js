/**
 * -----------------------------------
 * File: professional.login.service.js
 *
 * Purpose: Authenticate Professional login (and self-signup on first login)
 *
 * RESPONSIBILITIES:
 * - Verify OTP
 * - Find user by phone — if none exists yet, create a new Professional
 *   account for this phone (no staff involved, no name required upfront —
 *   they fill that in from their own dashboard)
 * - Refuse a phone already registered as Staff/Customer (defense in depth —
 *   send-professional-otp.action.js should block this before an OTP is even
 *   sent; authorize() must never hand out a Staff/Customer session just
 *   because someone typed their own number into the professional login)
 * - Verify account status
 * - Return authenticated user
 * -----------------------------------
 */

import { isCustomer, isStaff } from "@/middleware/role";
import { findUserByPhone, markPhoneVerified } from "@/repositories/user/user.repository";
import { findRolesByUserId } from "@/repositories/user-role/user-role.repository";
import { verifyOtp } from "@/services/auth/otp.service";
import { findProfessionalByUserId } from "@/repositories/professional/professional.repository";
import { logProfessionalActivityAs } from "@/services/professional/professional-activity.service";
import { createProfessionalAccount } from "@/services/professional/create-professional.service";
import { PROFESSIONAL_SIGNUP_ENABLED } from "@/lib/site-config";

export async function authenticateProfessionalUser(phone, otp) {
  const otpResult = await verifyOtp(phone, otp, "LOGIN");
  if (!otpResult.success) {
    return null;
  }

  let user = await findUserByPhone(phone);

  if (!user) {
    // Sign-up closed (see lib/site-config.js): an OTP alone never creates an account.
    if (!PROFESSIONAL_SIGNUP_ENABLED) return null;
    const createResult = await createProfessionalAccount({ phone }, null);
    if (!createResult.success) {
      return null;
    }
    user = await findUserByPhone(phone);
    await logProfessionalActivityAs(
      createResult.data.id,
      { actorUserId: user.id, actorName: phone, actorType: "PROFESSIONAL" },
      "SIGNED_UP",
      "Signed up on their own with mobile OTP"
    );
  } else {
    const roleCodes = (await findRolesByUserId(user.id)).map((userRole) => userRole.role.code);
    if (isStaff(roleCodes) || isCustomer(roleCodes)) {
      return null;
    }
  }

  //Account inactive
  if (!user.isActive) {
    return null;
  }

  // The OTP just proved they own this number.
  if (!user.phoneVerified) {
    await markPhoneVerified(user.id);
  }

  // Blocked (spam/abuse) professionals can't sign in.
  const professional = await findProfessionalByUserId(user.id);
  if (professional?.status === "BLOCKED") {
    return null;
  }

  return user;
}
