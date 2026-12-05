import { z } from "zod";

export const createLocalitySchema = z.object({
  name: z.string().trim().min(2, { message: "Locality name is required." }).max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { message: "Enter a valid 6-digit pincode." })
    .optional()
    .or(z.literal("")),
});
