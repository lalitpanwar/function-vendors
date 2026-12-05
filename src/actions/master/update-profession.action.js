/**
 * ----------------------------------
 * File: update-profession.action.js
 *
 * Purpose: edit an existing Profession's name
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Profession
 * - Revalidate Professions Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { revalidateMasterData } from "@/lib/master-data-cache";
import { errorResponse } from "@/lib/apiResponse";
import { requirePermission } from "@/lib/rbac";
import { editProfession } from "@/services/master/update-profession.service";
import { updateProfessionSchema } from "@/validations/master/update-profession.schema";
import { ROUTES } from "@/lib/routes";

export async function updateProfessionAction(professionId, data) {
  const denied = await requirePermission("MANAGE_CATALOG");
  if (denied) return denied;

  const validatedData = updateProfessionSchema.safeParse(data);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid data.");
  }

  const result = await editProfession(professionId, validatedData.data);

  if (result.success) {
    revalidatePath(ROUTES.manage.professions);
    revalidateMasterData();
  }

  return result;
}
