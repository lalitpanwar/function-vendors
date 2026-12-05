import { VALIDATION_MESSAGES } from "@/constants/validation-messages";
import { z } from "zod";
import { passwordSchema } from "@/validations/auth/password.schema";

const { NAME, PHONE, EMAIL, JOINING_DATE } = VALIDATION_MESSAGES;

export const createEmployeeSchema = z.object({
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

  // Same rule as password reset/change (8+ chars, a letter and a number).
  password: passwordSchema,

  joiningDate: z
    .string()
    .trim()
    .min(1, { message: JOINING_DATE.REQUIRED }),

  roleCode: z.enum(["ADMIN", "EXECUTIVE", "VERIFIER"], {
    message: "Select a role.",
  }),

  managerId: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),
});
