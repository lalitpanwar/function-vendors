/**
 * ----------------------------------
 * File: update-professional-profile.service.js
 *
 * Purpose: edit a professional's basic profile (name/phone/email/bio/experience)
 *
 * RESPONSIBILITIES:
 * - Validate Professional Exists
 * - Phone/Email Exists (excluding this professional's own user)
 * - Update User + Professional (one transaction)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findUserByEmail, findUserByPhone, updateUserRecord } from "@/repositories/user/user.repository";
import { findProfessionalById, updateProfessionalProfile } from "@/repositories/professional/professional.repository";

export async function updateProfessionalBasicInfo(professionalId, data) {
  const professional = await findProfessionalById(professionalId);
  if (!professional) {
    return errorResponse("Professional not found.");
  }

  const phoneOwner = await findUserByPhone(data.phone);
  if (phoneOwner && phoneOwner.id !== professional.userId) {
    return errorResponse("Phone number already exists.", {
      phone: ["Phone number already exists"],
    });
  }

  if (data.email) {
    const emailOwner = await findUserByEmail(data.email);
    if (emailOwner && emailOwner.id !== professional.userId) {
      return errorResponse("Email already exists.", {
        email: ["Email already exists."],
      });
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    await updateUserRecord(
      professional.userId,
      { name: data.name, phone: data.phone, email: data.email || null },
      tx
    );

    return updateProfessionalProfile(
      professionalId,
      { bio: data.bio || null, experience: data.experience ? Number(data.experience) : null },
      tx
    );
  });

  return successResponse("Profile updated.", updated);
}
