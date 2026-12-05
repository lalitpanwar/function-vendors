/**
 * ----------------------------------
 * File: update-profession-service.action.js
 *
 * Purpose: edit an existing catalog Service under a Profession
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Update Service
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
import { editProfessionService } from "@/services/master/update-profession-service.service";
import { updateProfessionServiceSchema } from "@/validations/master/update-profession-service.schema";
import { ROUTES } from "@/lib/routes";

export async function updateProfessionServiceAction(serviceId, data) {
  const denied = await requirePermission("MANAGE_CATALOG");
  if (denied) return denied;

  const validatedData = updateProfessionServiceSchema.safeParse(data);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid data.");
  }

  const result = await editProfessionService(serviceId, validatedData.data);

  if (result.success) {
    revalidatePath(ROUTES.manage.professions);
    revalidateMasterData();
  }

  return result;
}
