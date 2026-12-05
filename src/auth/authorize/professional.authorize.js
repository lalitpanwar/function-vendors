/**
 * -----------------------------
 * File: professional.authorize.js
 * 
 * Purpose: Authorize Professional Login(Phone + OTP)
 * 
 * NOTE:
 * Business logic will be added later.
 * -----------------------------
 */

import { authenticateProfessionalUser } from "@/services/auth/professional-login.service";

//return user      ✅ Login Success

//return null      ❌ Login Failed

//throw Error()    ❌ Exception
export async function authorizeProfessionalLogin(credentials){
   const {phone, otp} = credentials;

   const user = await authenticateProfessionalUser(phone, otp);

   return user;
}