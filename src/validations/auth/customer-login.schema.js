import { z } from "zod";
import { VALIDATION_MESSAGES } from "@/constants/validation-messages";

const {NAME, PHONE, OTP} = VALIDATION_MESSAGES;
export const customerLoginSchema = z.object({
  // Only asked (and shown) for a phone that doesn't have an account yet —
  // see CustomerAuthDialog. Optional here so a returning customer's submit
  // (no name field in the form) still validates.
  name: z
    .string()
    .trim()
    .max(80, { message: NAME.MAX })
    .regex(/^[A-Za-z\s]*$/, { message: NAME.INVALID })
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .min(1, {message: PHONE.REQUIRED})
    .regex(/^[6-9]\d{9}$/, {
      message: PHONE.INVALID,
    }),
  otp: z
    .string()
    .trim()
    .min(1, { message: OTP.REQUIRED})
    .length(6, { message: OTP.LENGTH }),
});
