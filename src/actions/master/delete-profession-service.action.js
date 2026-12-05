/**
 * ----------------------------------
 * File: delete-profession-service.action.js
 *
 * Purpose: permanently remove a catalog Service from a Profession
 *
 * RESPONSIBILITIES:
 * - Remove Service
 * - Revalidate Professions Page
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { revalidateMasterData } from "@/lib/master-data-cache";
import { requirePermission } from "@/lib/rbac";
import { removeProfessionService } from "@/services/master/delete-profession-service.service";
import { ROUTES } from "@/lib/routes";
import { idSchema, parseArgs } from "@/validations/common/action-args.schema";

export async function deleteProfessionServiceAction(serviceId) {
  const denied = await requirePermission("MANAGE_CATALOG");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(idSchema, serviceId);
  if (invalid) return invalid;

  const result = await removeProfessionService(serviceId);

  if (result.success) {
    revalidatePath(ROUTES.manage.professions);
    revalidateMasterData();
  }

  return result;
}
