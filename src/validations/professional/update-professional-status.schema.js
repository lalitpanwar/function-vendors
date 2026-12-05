import { z } from "zod";
import { PROFESSIONAL_STATUS_ACTION_CODES } from "@/data/professional-status";

export const updateProfessionalStatusSchema = z.object({
  action: z.enum(PROFESSIONAL_STATUS_ACTION_CODES),
});
