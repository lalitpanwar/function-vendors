/**
 * ----------------------------------
 * File: update-own-user-basic-info.service.js
 *
 * Purpose: a signed-in user (staff or professional) edits their own
 * name/email/phone — the fields every account type shares on User,
 * regardless of whether they're an Employee or a Professional.
 *
 * RESPONSIBILITIES:
 * - Validate User Exists
 * - Refuse to change whichever field is this account's sign-in ID — email
 *   for staff (office login), phone for professionals/customers (OTP login)
 *   — since the whole system trusts that value as unique and unchanging
 * - Phone/Email Exists (excluding this user)
 * - Update User
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { isCustomer, isProfessional, isStaff } from "@/middleware/role";
import { findUserByEmail, findUserByID, findUserByPhone, updateUserRecord } from "@/repositories/user/user.repository";
import { findRolesByUserId } from "@/repositories/user-role/user-role.repository";

export async function updateOwnUserBasicInfo(userId, data) {
  const currentUser = await findUserByID(userId);
  if (!currentUser) {
    return errorResponse("Account not found.");
  }

  const userRoles = await findRolesByUserId(userId);
  const roleCodes = userRoles.map((userRole) => userRole.role.code);

  if (isStaff(roleCodes) && (data.email || "") !== (currentUser.email || "")) {
    return errorResponse("Email is your sign-in ID and can't be changed here.", {
      email: ["Email can't be changed here."],
    });
  }

  if ((isProfessional(roleCodes) || isCustomer(roleCodes)) && data.phone !== currentUser.phone) {
    return errorResponse("Phone number is your sign-in ID and can't be changed here.", {
      phone: ["Phone number can't be changed here."],
    });
  }

  const phoneOwner = await findUserByPhone(data.phone);
  if (phoneOwner && phoneOwner.id !== userId) {
    return errorResponse("Phone number already exists.", {
      phone: ["Phone number already exists"],
    });
  }

  if (data.email) {
    const emailOwner = await findUserByEmail(data.email);
    if (emailOwner && emailOwner.id !== userId) {
      return errorResponse("Email already exists.", {
        email: ["Email already exists."],
      });
    }
  }

  const updated = await updateUserRecord(userId, { name: data.name, phone: data.phone, email: data.email || null });
  return successResponse("Profile updated.", updated);
}
