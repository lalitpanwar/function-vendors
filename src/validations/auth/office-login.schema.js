import { VALIDATION_MESSAGES } from "@/constants/validation-messages";
import { z } from "zod";

const {EMAIL, PASSWORD} =  VALIDATION_MESSAGES;
export const officeLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: EMAIL.REQUIRED})
    .email({message: EMAIL.INVALID}),

    password: z
  .string()
    .trim()
    .min(1, { message: PASSWORD.REQUIRED})
    .min(6, { message: PASSWORD.MIN })
    .max(100, { message: PASSWORD.MAX }),
});
