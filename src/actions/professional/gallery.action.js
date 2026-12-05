/**
 * ----------------------------------
 * File: gallery.action.js
 *
 * Purpose: add / remove / hide "photos of work" — by the professional
 * themselves (self-service dashboard) or by staff (manage panel).
 *
 * RESPONSIBILITIES:
 * - Authorize (own profile, or MANAGE_PROFESSIONALS)
 * - Validate arguments
 * - Call the gallery service, log the activity, refresh affected pages
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { errorResponse } from "@/lib/apiResponse";
import { requireOwnProfessional } from "@/lib/own-professional";
import { revalidateMarketplace } from "@/lib/marketplace-cache";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { requirePermission } from "@/lib/rbac";
import { ROUTES } from "@/lib/routes";
import { GALLERY_CAPTION_MAX } from "@/data/gallery";
import { findProfessionalById } from "@/repositories/professional/professional.repository";
import { findUserByID } from "@/repositories/user/user.repository";
import { addGalleryPhoto, removeGalleryPhoto, setGalleryPhotoVisibility } from "@/services/professional/gallery.service";
import { logProfessionalActivity } from "@/services/professional/professional-activity.service";
import { booleanSchema, idSchema, parseArgs } from "@/validations/common/action-args.schema";

const captionSchema = z
  .string()
  .trim()
  .max(GALLERY_CAPTION_MAX, `Keep the caption under ${GALLERY_CAPTION_MAX} characters.`)
  .optional()
  .or(z.literal(""));

// Every page that shows the gallery: both dashboards + the public profile.
async function refreshGalleryPages(professional) {
  const user = professional.user ?? (await findUserByID(professional.userId));
  revalidatePath(ROUTES.manage.professionalDetail(professional.id));
  revalidatePath(ROUTES.professional.profile);
  revalidatePath(
    ROUTES.marketplace.professionalProfile(
      buildProfessionalSlug({ name: user?.name, professionalCode: professional.professionalCode })
    )
  );
  revalidateMarketplace();
}

// ---------- shared bodies ----------

async function addPhoto(professional, formData) {
  const file = formData.get("file");
  const { data: caption, denied: invalid } = parseArgs(captionSchema, formData.get("caption") ?? "");
  if (invalid) return invalid;

  const result = await addGalleryPhoto(professional, file, caption);
  if (result.success) {
    await logProfessionalActivity(
      professional.id,
      "GALLERY_UPDATED",
      `Photo added${caption ? `: ${caption}` : ""}`
    );
    await refreshGalleryPages(professional);
  }
  return result;
}

async function removePhoto(professional, itemId) {
  const { denied: invalid } = parseArgs(idSchema, itemId);
  if (invalid) return invalid;

  const result = await removeGalleryPhoto(professional.id, itemId);
  if (result.success) {
    await logProfessionalActivity(
      professional.id,
      "GALLERY_UPDATED",
      `Photo removed${result.data?.title ? `: ${result.data.title}` : ""}`
    );
    await refreshGalleryPages(professional);
  }
  return result;
}

// ---------- professional (self-service) ----------

export async function addOwnGalleryPhotoAction(professionalId, formData) {
  const { denied, professional } = await requireOwnProfessional(professionalId);
  if (denied) return denied;
  return addPhoto(professional, formData);
}

export async function removeOwnGalleryPhotoAction(professionalId, itemId) {
  const { denied, professional } = await requireOwnProfessional(professionalId);
  if (denied) return denied;
  return removePhoto(professional, itemId);
}

// ---------- staff ----------

async function requireStaffProfessional(professionalId) {
  const denied = await requirePermission("MANAGE_PROFESSIONALS");
  if (denied) return { denied, professional: null };
  const { denied: invalid } = parseArgs(idSchema, professionalId);
  if (invalid) return { denied: invalid, professional: null };
  const professional = await findProfessionalById(professionalId);
  if (!professional) return { denied: errorResponse("Professional not found."), professional: null };
  return { denied: null, professional };
}

export async function addGalleryPhotoAction(professionalId, formData) {
  const { denied, professional } = await requireStaffProfessional(professionalId);
  if (denied) return denied;
  return addPhoto(professional, formData);
}

export async function removeGalleryPhotoAction(professionalId, itemId) {
  const { denied, professional } = await requireStaffProfessional(professionalId);
  if (denied) return denied;
  return removePhoto(professional, itemId);
}

/** Staff only: hide a photo from the public profile (or show it again). */
export async function setGalleryPhotoVisibilityAction(professionalId, itemId, visible) {
  const { denied, professional } = await requireStaffProfessional(professionalId);
  if (denied) return denied;
  const { denied: invalid } = parseArgs(z.object({ itemId: idSchema, visible: booleanSchema }), { itemId, visible });
  if (invalid) return invalid;

  const result = await setGalleryPhotoVisibility(professional.id, itemId, visible);
  if (result.success) {
    await logProfessionalActivity(
      professional.id,
      "GALLERY_UPDATED",
      `Photo ${visible ? "shown again" : "hidden"}${result.data?.title ? `: ${result.data.title}` : ""}`
    );
    await refreshGalleryPages(professional);
  }
  return result;
}
