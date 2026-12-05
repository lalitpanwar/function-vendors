import { z } from "zod";

export const employeeAreasSchema = z.array(
  z.object({
    stateId: z.string().trim().min(1),
    cityId: z.string().trim().nullable().optional(),
    localityId: z.string().trim().nullable().optional(),
  })
);
