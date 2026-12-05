/**
 * ----------------------------------
 * File: create-locality.action.js
 *
 * Purpose: manually add a new locality under a city
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Create Locality
 * - Revalidate Locations Page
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
import { addLocality } from "@/services/master/create-locality.service";
import { createLocalitySchema } from "@/validations/master/create-locality.schema";
import { ROUTES } from "@/lib/routes";

export async function createLocalityAction(cityId, data) {
  const denied = await requirePermission("MANAGE_LOCATIONS");
  if (denied) return denied;

  const validatedData = createLocalitySchema.safeParse(data);
  if (!validatedData.success) {
    return errorResponse(validatedData.error.issues[0]?.message || "Invalid data.");
  }

  const result = await addLocality(cityId, validatedData.data);

  if (result.success) {
    revalidatePath(ROUTES.manage.locations);
    revalidateMasterData();
  }

  return result;
}
