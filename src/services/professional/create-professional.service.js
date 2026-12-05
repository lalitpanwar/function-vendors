/**
 * ----------------------------------
 * File: create-professional.service.js
 *
 * Purpose: create new professional (karigar) profile, created by staff
 *
 * RESPONSIBILITIES:
 * - Phone/Email Exists
 * - Generate Professional Code
 * - Find the PROFESSIONAL Role
 * - Create User + Professional + Role Assignment (one transaction)
 *
 * NOTE:
 * No Prisma queries here. No password here — professionals sign in with
 * phone + OTP (see login/professional), never a password.
 * ----------------------------------
 */

import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import {
  createUserRecord,
  findUserByEmail,
  findUserByPhone,
} from "@/repositories/user/user.repository";
import {
  createProfessional,
  findLastProfessionalCode,
  findProfessionalByUserId,
} from "@/repositories/professional/professional.repository";
import { createUserRole } from "@/repositories/user-role/user-role.repository";
import { findRoleByCode } from "@/repositories/role/role.repository";

//Generate Next Professional Code (PRF000001, PRF000002, ...)
async function generateNextProfessionalCode() {
  const lastProfessional = await findLastProfessionalCode();

  const lastNumber = lastProfessional
    ? Number(lastProfessional.professionalCode.replace(/\D/g, ""))
    : 0;

  return `PRF${String(lastNumber + 1).padStart(6, "0")}`;
}

export async function createProfessionalAccount(data, createdByEmployeeId) {
  //Phone Exists
  const phoneExists = await findUserByPhone(data.phone);
  if (phoneExists) {
    // If it's already a professional, hand back its id so the form can
    // offer "Open existing profile" instead of a dead end.
    const existing = await findProfessionalByUserId(phoneExists.id);
    return {
      ...errorResponse(
        existing
          ? `This number is already registered as ${phoneExists.name || "a professional"} (${existing.professionalCode}).`
          : "This number is already registered with another account.",
        { phone: ["Phone number already exists"] }
      ),
      data: existing ? { existingProfessionalId: existing.id } : null,
    };
  }

  //Email Exists (optional field)
  if (data.email) {
    const emailExists = await findUserByEmail(data.email);
    if (emailExists) {
      return errorResponse("Email already exists.", {
        email: ["Email already exists."],
      });
    }
  }

  const role = await findRoleByCode("PROFESSIONAL");
  if (!role) {
    return errorResponse("PROFESSIONAL role not found. Please run the role seed first.");
  }

  const professionalCode = await generateNextProfessionalCode();

  const professional = await prisma.$transaction(async (tx) => {
    const user = await createUserRecord(
      {
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        isActive: true,
        // Staff-created vs signed up on their own with OTP.
        registrationSource: createdByEmployeeId ? "ADMIN" : "SELF",
      },
      tx
    );

    const newProfessional = await createProfessional(
      {
        userId: user.id,
        professionalCode,
        bio: data.bio || null,
        experience: data.experience ? Number(data.experience) : null,
        createdByEmployeeId,
        // Whoever adds a professional owns the follow-up (completing the
        // profile, the verification call) until someone reassigns it.
        assignedEmployeeId: createdByEmployeeId,
      },
      tx
    );

    await createUserRole(
      {
        userId: user.id,
        roleId: role.id,
      },
      tx
    );

    return newProfessional;
  });

  return successResponse("Professional created successfully.", professional);
}
