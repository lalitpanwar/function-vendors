import { z } from "zod";

export const professionalServiceAreasSchema = z
  .array(
    z.object({
      stateId: z.string().trim().min(1),
      cityId: z.string().trim().min(1),
      localityId: z.string().trim().nullable().optional(),
      coversEntireCity: z.boolean().optional(),
    })
  )
  .min(1, "Select at least one service area.");
