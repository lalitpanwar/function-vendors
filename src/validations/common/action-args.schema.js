import { z } from "zod";
import { errorResponse } from "@/lib/apiResponse";

// Shared Zod schemas for Server Actions that take plain arguments (an id, a
// flag, a status) instead of a form. Server Actions are public endpoints —
// a crafted request can send anything, so even these get validated.

export const idSchema = z.string().trim().min(1, "Missing id.").max(64, "Invalid id.");

export const idListSchema = z.array(idSchema).min(1, "Select at least one item.").max(500, "Too many items selected.");

export const booleanSchema = z.boolean({ message: "Invalid value." });

export const remarksSchema = z.string().trim().max(500, "Keep remarks under 500 characters.").optional().nullable();

/**
 * Validate a Server Action's arguments.
 * @returns {{ data: any, denied: null } | { data: null, denied: object }}
 *
 * @example
 *   const { data, denied } = parseArgs(z.object({ id: idSchema }), { id });
 *   if (denied) return denied;
 */
export function parseArgs(schema, value) {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    return { data: null, denied: errorResponse(parsed.error.issues[0]?.message || "Invalid data.") };
  }
  return { data: parsed.data, denied: null };
}
