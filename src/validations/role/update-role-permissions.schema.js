import { z } from "zod";

export const updateRolePermissionsSchema = z.array(z.string().trim().min(1));
