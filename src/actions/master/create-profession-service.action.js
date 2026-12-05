/**
 * ----------------------------------
 * File: create-profession-service.action.js
 *
 * Purpose: manually add a new catalog service under a profession
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Create Service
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
import { addProfessionService } from "@/services/master/create-profession-service.service";
import { createProfessionServiceSchema } from "@/validations/master/create-profession-service.schema";
import { ROUTES } from "@/lib/routes";

export async function createProfessionServiceAction(professionId, data) {
  const denied = await requirePermission("MANAGE_CATALOG");
  if (denied) return denied;

  const validatedData = createProfessionServiceSchema.safeParse(data);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid data.");
  }

  const result = await addProfessionService(professionId, validatedData.data);

  if (result.success) {
    revalidatePath(ROUTES.manage.professions);
    revalidateMasterData();
  }

  return result;
}
