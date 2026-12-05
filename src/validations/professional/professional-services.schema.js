import { z } from "zod";

export const professionalServicesSchema = z.array(
  z.object({
    serviceId: z.string().trim().min(1),
    price: z.number().nonnegative().max(999999.99, "Price is too large.").nullable().optional(),
  })
);
