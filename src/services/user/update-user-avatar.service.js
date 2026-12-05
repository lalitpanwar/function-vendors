/**
 * ----------------------------------
 * File: update-user-avatar.service.js
 *
 * Purpose: upload/replace a user's profile photo
 *
 * RESPONSIBILITIES:
 * - Validate file (present, type, size)
 * - Validate User Exists
 * - Upload to the owner's Cloudinary folder as "avatar" (overwrites in
 *   place), update User, delete a legacy differently-named photo (best-effort)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import {
  CLOUDINARY_NOT_CONFIGURED_MESSAGE,
  cloudinaryFolders,
  deleteImage,
  isCloudinaryConfigured,
  uploadImageBuffer,
} from "@/lib/cloudinary";
import { findUserByID, updateUserRecord } from "@/repositories/user/user.repository";
import { findEmployeeByUserID } from "@/repositories/employee/employee.repository";
import { findProfessionalByUserId } from "@/repositories/professional/professional.repository";
import { readUploadedImage } from "@/lib/image-file";


// professionals/<PRF…>, staff/<EMP…>, or users/<id> — see src/lib/cloudinary.js
async function avatarFolderFor(userId) {
  const [professional, employee] = await Promise.all([findProfessionalByUserId(userId), findEmployeeByUserID(userId)]);
  if (professional) return cloudinaryFolders.professional(professional.professionalCode);
  if (employee) return cloudinaryFolders.staff(employee.employeeCode);
  return cloudinaryFolders.user(userId);
}

export async function updateUserAvatar(userId, file) {
  if (!isCloudinaryConfigured()) {
    return errorResponse(CLOUDINARY_NOT_CONFIGURED_MESSAGE);
  }
  // Type, 2KB–300KB and real-image checks (the browser compresses first).
  const { buffer, error } = await readUploadedImage(file);
  if (error) return errorResponse(error);

  const user = await findUserByID(userId);
  if (!user) {
    return errorResponse("User not found.");
  }

  let url, publicId;
  try {
    ({ url, publicId } = await uploadImageBuffer(buffer, { folder: await avatarFolderFor(userId), publicId: "avatar" }));
  } catch (error) {
    console.error("Avatar upload to Cloudinary failed:", error?.message ?? error);
    return errorResponse("Photo upload failed. Please try again.");
  }

  const updated = await updateUserRecord(userId, { avatarUrl: url, avatarPublicId: publicId });

  // The new photo overwrote "avatar" in place; only an older photo stored
  // under a different id (pre-folder-layout uploads) needs deleting.
  // Best-effort — not worth failing the request over.
  if (user.avatarPublicId && user.avatarPublicId !== publicId) {
    deleteImage(user.avatarPublicId).catch(() => {});
  }

  return successResponse("Photo updated.", updated);
}
