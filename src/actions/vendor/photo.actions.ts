"use server";

import cloudinary, { cloudinaryFolders, CLOUDINARY_NOT_CONFIGURED_MESSAGE, isCloudinaryConfigured } from "@/lib/cloudinary";
import { getAccess } from "@/lib/access";
import { fail, ok } from "@/lib/result";
import { findVendorById } from "@/repositories/vendor/vendor.repository";

const VENDOR_ID = /^[a-z0-9]{20,40}$/;

/**
 * Signature for a direct browser -> Cloudinary upload into this vendor's folder.
 * The file never passes through our server (Server Actions have a small body limit).
 * Checked here again, even though the form only asks for it when allowed:
 * Server Actions are public endpoints.
 */
export async function signVendorPhotoUploadAction(vendorId: string) {
  const access = await getAccess();
  if (!access?.can("MANAGE_VENDORS")) return fail("Aapko photo upload karne ki permission nahi hai.");
  if (!isCloudinaryConfigured()) return fail(CLOUDINARY_NOT_CONFIGURED_MESSAGE);
  if (typeof vendorId !== "string" || !VENDOR_ID.test(vendorId)) return fail("Galat vendor.");

  // An existing vendor: same edit rule as the form. A new one: the id is only a draft.
  const existing = await findVendorById(vendorId);
  if (existing && !access.can("APPROVE_VENDORS") && !(existing.createdById === access.userId && existing.status !== "APPROVED")) {
    return fail("Is vendor ki photo aap nahi badal sakte.");
  }

  const folder = cloudinaryFolders.vendor(vendorId);
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request({ folder, timestamp }, process.env.CLOUDINARY_API_SECRET as string);

  return ok("Ready", {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME as string,
    apiKey: process.env.CLOUDINARY_API_KEY as string,
    folder,
    timestamp,
    signature,
  });
}
