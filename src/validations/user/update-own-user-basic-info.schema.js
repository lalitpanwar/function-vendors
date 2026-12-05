import { VALIDATION_MESSAGES } from "@/constants/validation-messages";
import { z } from "zod";

const { NAME, PHONE, EMAIL } = VALIDATION_MESSAGES;

export const updateOwnUserBasicInfoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: NAME.REQUIRED })
    .max(80, { message: NAME.MAX })
    .regex(/^[A-Za-z\s]+$/, { message: NAME.INVALID }),

  phone: z
    .string()
    .trim()
    .min(1, { message: PHONE.REQUIRED }),

  email: z
    .string()
    .trim()
    .email({ message: EMAIL.INVALID })
    .optional()
    .or(z.literal("")),
});
