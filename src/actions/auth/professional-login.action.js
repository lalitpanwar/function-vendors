"use server";
import { signIn } from "@/auth";
import { getValidationErrors } from "@/lib/errorValidation";
import { professionalLoginSchema } from "@/validations/auth/professional-login.schema";
import { AuthError } from "next-auth";
import { ROUTES } from "@/lib/routes";

export async function professionalLoginAction(previousState, formData) {
  const credentials = {
    phone: formData.get("phone"),
    otp: formData.get("otp"),
  };

  try {
    const validatedData = professionalLoginSchema.safeParse(credentials);

    if (!validatedData.success) {
      return {
        success: false,
        values: {
          phone: credentials?.phone,
        },
        errors: getValidationErrors(validatedData.error),
        message: "",
      };
    }

    await signIn("professional-login", {
      ...validatedData.data,
      redirectTo: ROUTES.professional.overview,
    });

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
            phone: credentials.phone,
          },
          errors: {},
          message: "Invalid phone number or OTP.",
        };

      default:
        return {
          success: false,
          values: {
            phone: credentials.phone,
          },
          errors: {},
          message: "Something went wrong.",
        };
    }
  }
}
