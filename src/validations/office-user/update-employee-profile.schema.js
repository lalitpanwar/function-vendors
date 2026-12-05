import { VALIDATION_MESSAGES } from "@/constants/validation-messages";
import { z } from "zod";

const { NAME, PHONE, EMAIL, JOINING_DATE } = VALIDATION_MESSAGES;

export const updateEmployeeProfileSchema = z.object({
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
    .min(1, { message: EMAIL.REQUIRED })
    .email({ message: EMAIL.INVALID }),

  joiningDate: z
    .string()
    .trim()
    .min(1, { message: JOINING_DATE.REQUIRED }),

  managerId: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),
});
