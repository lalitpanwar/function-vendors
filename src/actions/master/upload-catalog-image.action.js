/**
 * ----------------------------------
 * File: upload-catalog-image.action.js
 *
 * Purpose: upload an image for catalog data (e.g. a ProfessionService photo)
 * to Cloudinary. Doesn't touch the database — the caller attaches the
 * returned {url, publicId} to whatever record it belongs to.
 *
 * RESPONSIBILITIES:
 * - Validate file (present, type, size)
 * - Upload to Cloudinary
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { errorResponse, successResponse } from "@/lib/apiResponse";
import {
  CLOUDINARY_NOT_CONFIGURED_MESSAGE,
  cloudinaryFolders,
  isCloudinaryConfigured,
  uploadImageBuffer,
} from "@/lib/cloudinary";
import { requirePermission } from "@/lib/rbac";
import { readUploadedImage } from "@/lib/image-file";


export async function uploadCatalogImageAction(file) {
  const denied = await requirePermission("MANAGE_CATALOG");
  if (denied) return denied;

  if (!isCloudinaryConfigured()) {
    return errorResponse(CLOUDINARY_NOT_CONFIGURED_MESSAGE);
  }
  // Type, 2KB–300KB and real-image checks (the browser compresses first).
  const { buffer, error } = await readUploadedImage(file);
  if (error) return errorResponse(error);

  try {
    const { url, publicId } = await uploadImageBuffer(buffer, cloudinaryFolders.catalog());
    return successResponse("Image uploaded.", { url, publicId });
  } catch (error) {
    console.error("Catalog image upload to Cloudinary failed:", error?.message ?? error);
    return errorResponse("Image upload failed. Please try again.");
  }
}
