/**
 * ----------------------------------
 * File: create-user.action.js
 *
 * Purpose: create new user record via form
 *
 * RESPONSIBILITIES:
 * - Validate Data
 * - Return Validation Error
 * - Create New User
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { validationResponse } from "@/lib/apiResponse";
import { getValidationErrors } from "@/lib/errorValidation";
import { requirePermission } from "@/lib/rbac";
import { createUser } from "@/services/user/create-user.service";
import { createUserSchema } from "@/validations/user/create-user-schema";

export async function createUserAction(previousState, formData) {
  const denied = await requirePermission("MANAGE_USERS");
  if (denied) return denied;

    // Get Data
  const data = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    password: formData.get("password"),
  };

  //Validated Data using Zod
  const validatedData = createUserSchema.safeParse(data);

  //Return Validation Response
  if (!validatedData.success) {
    return validationResponse(getValidationErrors(validatedData.error));
  }

  //Create New User
  
  return await createUser(validatedData.data);
}
