/**
 * ----------------------------------
 * File: create-customer.service.js
 *
 * Purpose: create a new Customer account (self-signup on first OTP login)
 *
 * RESPONSIBILITIES:
 * - Phone Exists
 * - Find the CUSTOMER Role
 * - Create User + Role Assignment (one transaction)
 *
 * NOTE:
 * No Prisma queries here. No password here — customers sign in with phone +
 * OTP, never a password. Unlike a Professional, a customer has nothing
 * beyond the User row itself (no separate profile table).
 * ----------------------------------
 */

import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { createUserRecord, findUserByPhone } from "@/repositories/user/user.repository";
import { createUserRole } from "@/repositories/user-role/user-role.repository";
import { findRoleByCode } from "@/repositories/role/role.repository";

export async function createCustomerAccount({ phone }) {
  const phoneExists = await findUserByPhone(phone);
  if (phoneExists) {
    return errorResponse("Phone number already exists.", {
      phone: ["Phone number already exists"],
    });
  }

  const role = await findRoleByCode("CUSTOMER");
  if (!role) {
    return errorResponse("CUSTOMER role not found. Please run the role seed first.");
  }

  const user = await prisma.$transaction(async (tx) => {
    const newUser = await createUserRecord({ phone, isActive: true, registrationSource: "SELF" }, tx);

    await createUserRole({ userId: newUser.id, roleId: role.id }, tx);

    return newUser;
  });

  return successResponse("Customer account created.", user);
}
