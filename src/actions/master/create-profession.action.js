/**
 * ----------------------------------
 * File: create-profession.action.js
 *
 * Purpose: manually add a new profession
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Create Profession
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
import { addProfession } from "@/services/master/create-profession.service";
import { createProfessionSchema } from "@/validations/master/create-profession.schema";
import { ROUTES } from "@/lib/routes";

export async function createProfessionAction(data) {
  const denied = await requirePermission("MANAGE_CATALOG");
  if (denied) return denied;

  const validatedData = createProfessionSchema.safeParse(data);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid data.");
  }

  const result = await addProfession(validatedData.data);

  if (result.success) {
    revalidatePath(ROUTES.manage.professions);
    revalidateMasterData();
  }

  return result;
}
