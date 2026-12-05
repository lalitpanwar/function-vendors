/**
 * -----------------------------------
 * File: customer-login.service.js
 *
 * Purpose: Authenticate Customer login (and self-signup on first login)
 *
 * RESPONSIBILITIES:
 * - Verify OTP
 * - Find user by phone — if none exists yet, create a new Customer account
 *   for this phone (no name required upfront)
 * - Refuse a phone already registered as Staff/Professional (defense in
 *   depth — send-customer-otp.action.js already blocks this before an OTP
 *   is even sent, but authorize() must never hand out a Staff/Professional
 *   session just because someone typed their own number into the customer
 *   dialog)
 * - Verify account status
 * - Return authenticated user
 * -----------------------------------
 */

import { isProfessional, isStaff } from "@/middleware/role";
import { findUserByPhone, markPhoneVerified } from "@/repositories/user/user.repository";
import { findRolesByUserId } from "@/repositories/user-role/user-role.repository";
import { verifyOtp } from "@/services/auth/otp.service";
import { createCustomerAccount } from "@/services/user/create-customer.service";

export async function authenticateCustomerUser(phone, otp) {
  const otpResult = await verifyOtp(phone, otp, "LOGIN");
  if (!otpResult.success) {
    return null;
  }

  let user = await findUserByPhone(phone);

  if (!user) {
    const createResult = await createCustomerAccount({ phone });
    if (!createResult.success) {
      return null;
    }
    user = await findUserByPhone(phone);
  } else {
    const roleCodes = (await findRolesByUserId(user.id)).map((userRole) => userRole.role.code);
    if (isStaff(roleCodes) || isProfessional(roleCodes)) {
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

  return user;
}
