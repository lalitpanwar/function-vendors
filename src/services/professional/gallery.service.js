/**
 * ----------------------------------
 * File: gallery.service.js
 *
 * Purpose: a professional's "photos of work" — upload, remove, hide/show.
 *
 * RESPONSIBILITIES:
 * - Validate file type/size and the per-professional photo limit
 * - Upload to Cloudinary under <root>/professionals/<code>/gallery
 * - Keep the DB row and the Cloudinary file in sync on delete
 *
 * Photos go live straight away (only ACTIVE professionals are public
 * anyway); staff can hide any photo from the professional's page.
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
import { readUploadedImage } from "@/lib/image-file";
import { GALLERY_MAX_PHOTOS, GALLERY_TOTAL_BYTES, IMAGE_MAX_BYTES, formatBytes } from "@/data/gallery";
import {
  countGalleryForProfessional,
  createGalleryItem,
  deleteGalleryItem,
  findGalleryForProfessional,
  findGalleryItem,
  findMaxGallerySortOrder,
  sumGalleryBytes,
  updateGalleryItem,
} from "@/repositories/professional/professional-gallery.repository";

export async function getGallery(professionalId) {
  return findGalleryForProfessional(professionalId);
}

/**
 * Storage a professional's gallery uses. Older photos uploaded before sizes
 * were recorded count as the per-photo maximum, so the cap is never
 * under-counted.
 */
export async function getGalleryUsage(professionalId) {
  const { known, unknownCount } = await sumGalleryBytes(professionalId);
  return known + unknownCount * IMAGE_MAX_BYTES;
}

/** @param professional { id, professionalCode } */
export async function addGalleryPhoto(professional, file, caption) {
  if (!isCloudinaryConfigured()) {
    return errorResponse(CLOUDINARY_NOT_CONFIGURED_MESSAGE);
  }

  // Type, 2KB–300KB and real-image checks (the client compresses first).
  const { buffer, error } = await readUploadedImage(file);
  if (error) return errorResponse(error);

  const [count, used] = await Promise.all([
    countGalleryForProfessional(professional.id),
    getGalleryUsage(professional.id),
  ]);
  if (count >= GALLERY_MAX_PHOTOS) {
    return errorResponse(`You can add up to ${GALLERY_MAX_PHOTOS} photos. Remove one to add another.`);
  }
  if (used + buffer.length > GALLERY_TOTAL_BYTES) {
    return errorResponse(
      `Photo storage is full (${formatBytes(used)} of ${formatBytes(GALLERY_TOTAL_BYTES)} used). Remove a photo to add another.`
    );
  }

  let uploaded;
  try {
    uploaded = await uploadImageBuffer(buffer, cloudinaryFolders.professionalGallery(professional.professionalCode));
  } catch (uploadError) {
    console.error("Gallery upload to Cloudinary failed:", uploadError?.message ?? uploadError);
    return errorResponse("Photo upload failed. Please try again.");
  }

  const item = await createGalleryItem({
    professionalId: professional.id,
    mediaType: "IMAGE",
    fileUrl: uploaded.url,
    publicId: uploaded.publicId,
    width: uploaded.width ?? null,
    height: uploaded.height ?? null,
    // What Cloudinary actually stores (falls back to what we received).
    bytes: uploaded.bytes ?? buffer.length,
    title: caption || null,
    sortOrder: (await findMaxGallerySortOrder(professional.id)) + 1,
  });

  return successResponse("Photo added.", item);
}

export async function removeGalleryPhoto(professionalId, itemId) {
  const item = await findGalleryItem(itemId);
  if (!item || item.professionalId !== professionalId) {
    return errorResponse("Photo not found.");
  }

  await deleteGalleryItem(itemId);
  if (item.publicId) {
    // Best effort — the row is already gone, an orphaned file only costs storage.
    deleteImage(item.publicId).catch((error) =>
      console.error("Gallery delete on Cloudinary failed:", error?.message ?? error)
    );
  }
  return successResponse("Photo removed.", { title: item.title });
}

export async function setGalleryPhotoVisibility(professionalId, itemId, visible) {
  const item = await findGalleryItem(itemId);
  if (!item || item.professionalId !== professionalId) {
    return errorResponse("Photo not found.");
  }
  const updated = await updateGalleryItem(itemId, { isActive: visible });
  return successResponse(visible ? "Photo shown on the profile." : "Photo hidden from the profile.", updated);
}
