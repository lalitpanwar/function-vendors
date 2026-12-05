import { z } from "zod";

// Code is deliberately excluded — it's used as an identity key throughout the
// codebase's hardcoded role-checks (STAFF_ROLES, MANAGER_ELIGIBLE_ROLES, etc),
// so it's set once at creation and never changed.
export const updateRoleSchema = z.object({
  displayName: z.string().trim().min(2, { message: "Display name is required." }).max(60),
  description: z.string().trim().max(300).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).optional(),
});
