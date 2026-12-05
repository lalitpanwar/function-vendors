/**
 * -----------------------------
 * File: customer.authorize.js
 *
 * Purpose: Authorize Customer Login (Phone + OTP)
 * -----------------------------
 */

import { authenticateCustomerUser } from "@/services/auth/customer-login.service";

//return user      ✅ Login Success

//return null      ❌ Login Failed

//throw Error()    ❌ Exception
export async function authorizeCustomerLogin(credentials) {
  const { phone, otp } = credentials;

  const user = await authenticateCustomerUser(phone, otp);

  return user;
}
