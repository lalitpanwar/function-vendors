"use server";
import { signIn } from "@/auth";
import { getValidationErrors } from "@/lib/errorValidation";
import { officeLoginSchema } from "@/validations/auth/office-login.schema";
import { AuthError } from "next-auth";
import { ROUTES } from "@/lib/routes";
import { getRequestClient } from "@/lib/request-ip";
import { hit, isLimited, reset } from "@/lib/rate-limit";

// Brute-force guard: after this many wrong passwords the email (or the
// device/IP, across emails) is locked out for the rest of the window.
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_EMAIL = 5;
const MAX_FAILS_PER_IP = 20;

export async function officeLoginAction(previousState, formData) {
  const credentials = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  try {
    const validatedData = officeLoginSchema.safeParse(credentials);

    if (!validatedData.success) {
      return {
        success: false,
        values: {
          email: credentials?.email,
        },
        errors: getValidationErrors(validatedData.error),
        message: "",
      };
    }

    const emailKey = `office-login:email:${validatedData.data.email.toLowerCase()}`;
    const { ip } = await getRequestClient();
    const ipKey = `office-login:ip:${ip}`;
    if (isLimited(emailKey, MAX_FAILS_PER_EMAIL, LOGIN_WINDOW_MS) || isLimited(ipKey, MAX_FAILS_PER_IP, LOGIN_WINDOW_MS)) {
      return {
        success: false,
        values: { email: credentials.email },
        errors: {},
        message: "Too many failed attempts. Please wait 15 minutes and try again.",
      };
    }

    try {
      await signIn("office-login", {
        ...validatedData.data,
        redirectTo: ROUTES.manage.overview,
      });
    } catch (error) {
      if (error instanceof AuthError && error.type === "CredentialsSignin") {
        hit(emailKey, LOGIN_WINDOW_MS);
        hit(ipKey, LOGIN_WINDOW_MS);
      } else if (!(error instanceof AuthError)) {
        // signIn() succeeds by throwing a redirect — clear the counter.
        reset(emailKey);
      }
      throw error;
    }

    return {
      success: true,
    };
  } catch (error) {
    if (!(error instanceof AuthError)) {
      throw error;
    }

    switch (error.type) {
      case "CredentialsSignin":
        return {
          success: false,
          values: {
            email: credentials.email,
          },
          errors: {},
          message: "Invalid email or password.",
        };

      default:
        return {
          success: false,
          values: {
            email: credentials.email,
          },
          errors: {},
          message: "Something went wrong.",
        };
    }
  }
}
