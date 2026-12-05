import { z } from "zod";

export const createRoleSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, { message: "Role code is required." })
    .max(40)
    .regex(/^[A-Z][A-Z0-9_]*$/, {
      message: "Code must be UPPER_SNAKE_CASE (letters, numbers, underscores; starts with a letter).",
    }),
  displayName: z.string().trim().min(2, { message: "Display name is required." }).max(60),
  description: z.string().trim().max(300).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).optional(),
});
