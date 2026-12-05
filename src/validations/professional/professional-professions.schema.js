import { z } from "zod";

export const professionalProfessionsSchema = z
  .array(
    z.object({
      professionId: z.string().trim().min(1),
      experience: z.number().int().nonnegative().max(75, "Experience must be 75 years or less.").nullable().optional(),
      isPrimary: z.boolean().optional(),
    })
  )
  .min(1, "Select at least one profession.");
