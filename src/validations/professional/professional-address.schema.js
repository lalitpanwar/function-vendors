import { z } from "zod";

export const professionalAddressSchema = z.object({
  stateId: z.string().trim().min(1, { message: "Select a state." }),
  cityId: z.string().trim().min(1, { message: "Select a city." }),
  localityId: z.string().trim().optional().or(z.literal("")),
  addressLine1: z.string().trim().min(1, { message: "Address is required." }),
  addressLine2: z.string().trim().optional().or(z.literal("")),
  landmark: z.string().trim().optional().or(z.literal("")),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { message: "Enter a valid 6-digit pincode." }),
});
