import { z } from "zod";

export const createProfessionSchema = z.object({
  name: z.string().trim().min(2, { message: "Profession name is required." }).max(80),
});
