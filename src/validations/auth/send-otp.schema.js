import { z } from "zod";
import { VALIDATION_MESSAGES } from "@/constants/validation-messages";

const { PHONE } = VALIDATION_MESSAGES;

export const sendOtpSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, { message: PHONE.REQUIRED })
    .regex(/^[6-9]\d{9}$/, { message: PHONE.INVALID }),
});
