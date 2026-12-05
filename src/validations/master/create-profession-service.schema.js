import { z } from "zod";

export const createProfessionServiceSchema = z.object({
  name: z.string().trim().min(2, { message: "Service name is required." }).max(80),
  description: z.string().trim().max(300).optional().or(z.literal("")),
  price: z.coerce.number().positive({ message: "Price must be greater than 0." }).max(999999.99).optional().or(z.literal("")),
  isPrimary: z.boolean().optional(),
  image: z.string().trim().optional().or(z.literal("")),
  imagePublicId: z.string().trim().optional().or(z.literal("")),
});
