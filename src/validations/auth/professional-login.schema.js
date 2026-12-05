import { z } from "zod";
import { VALIDATION_MESSAGES } from "@/constants/validation-messages";

const {PHONE, OTP} = VALIDATION_MESSAGES;
export const professionalLoginSchema = z.object({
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

