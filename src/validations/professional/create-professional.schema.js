import { VALIDATION_MESSAGES } from "@/constants/validation-messages";
import { z } from "zod";

const { NAME, PHONE, EMAIL, EXPERIENCE } = VALIDATION_MESSAGES;

export const createProfessionalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: NAME.REQUIRED })
    .max(80, { message: NAME.MAX })
    // Letters in any script (many karigars write their name in Hindi),
    // spaces, dots and apostrophes ("Md. Irfan", "D'Souza").
    .regex(/^[\p{L}\p{M}\s.']+$/u, { message: NAME.INVALID }),

  phone: z
    .string()
    .trim()
    .min(1, { message: PHONE.REQUIRED })
    .regex(/^[6-9]\d{9}$/, { message: PHONE.INVALID }),

  email: z
    .string()
    .trim()
    .email({ message: EMAIL.INVALID })
    .optional()
    .or(z.literal("")),

  bio: z
    .string()
    .trim()
    .max(500, { message: "Bio is too long." })
    .optional()
    .or(z.literal("")),

  experience: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((val) => !val || /^\d{1,2}$/.test(val), { message: EXPERIENCE.INVALID })
    .refine((val) => !val || Number(val) <= 75, { message: EXPERIENCE.RANGE }),
});
