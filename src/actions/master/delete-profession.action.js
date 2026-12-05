/**
 * ----------------------------------
 * File: delete-profession.action.js
 *
 * Purpose: permanently remove a Profession from the catalog
 *
 * RESPONSIBILITIES:
 * - Remove Profession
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
import { removeProfession } from "@/services/master/delete-profession.service";
import { ROUTES } from "@/lib/routes";
import { idSchema, parseArgs } from "@/validations/common/action-args.schema";

export async function deleteProfessionAction(professionId) {
  const denied = await requirePermission("MANAGE_CATALOG");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(idSchema, professionId);
  if (invalid) return invalid;

  const result = await removeProfession(professionId);

  if (result.success) {
    revalidatePath(ROUTES.manage.professions);
    revalidateMasterData();
  }

  return result;
}
