/**
 * ----------------------------------
 * File: customer-login.action.js
 *
 * Purpose: verify a customer's phone+OTP (signing them in) from
 * CustomerAuthDialog — an in-marketplace dialog, not a page, so this never
 * navigates (`redirect: false`); the dialog reacts to the returned state.
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";
import { signIn } from "@/auth";
import { getValidationErrors } from "@/lib/errorValidation";
import { findUserByPhone, updateUserRecord } from "@/repositories/user/user.repository";
import { customerLoginSchema } from "@/validations/auth/customer-login.schema";
import { AuthError } from "next-auth";

export async function customerLoginAction(previousState, formData) {
  const raw = {
    // The Name field only renders for a phone with no account yet — for a
    // returning customer, formData.get("name") is `null` (no such field in
    // the form at all), which Zod's `.optional()` rejects (it only accepts
    // `undefined`, not `null`). Normalize to "" so that submission validates.
    name: formData.get("name") || "",
    phone: formData.get("phone"),
    otp: formData.get("otp"),
  };

  try {
    const validatedData = customerLoginSchema.safeParse(raw);

    if (!validatedData.success) {
      return {
        success: false,
        values: { phone: raw?.phone },
        errors: getValidationErrors(validatedData.error),
        message: "",
      };
    }

    const { name, phone, otp } = validatedData.data;

    // Session cookie is set as a side effect here (redirect: false skips the
    // navigation but still signs them in).
    await signIn("customer-login", { phone, otp, redirect: false });

    const user = await findUserByPhone(phone);
    if (name && !user?.name) {
      await updateUserRecord(user.id, { name });
    }

    return { success: true, values: { phone }, errors: {} };
  } catch (error) {
    if (!(error instanceof AuthError)) {
      throw error;
    }

    switch (error.type) {
      case "CredentialsSignin":
        return {
          success: false,
          values: { phone: raw.phone },
          errors: {},
          message: "Invalid phone number or OTP.",
        };

      default:
        return {
          success: false,
          values: { phone: raw.phone },
          errors: {},
          message: "Something went wrong.",
        };
    }
  }
}
