import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// All three keys must be in .env (see .env.example) — without them every
// upload fails, so callers check this first and show a clear message.
export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
  );
}

export const CLOUDINARY_NOT_CONFIGURED_MESSAGE =
  "Image upload isn't set up yet — add the Cloudinary keys to .env and restart the server.";

/**
 * Folder layout in Cloudinary — every upload lives under one root
 * (CLOUDINARY_FOLDER, default "hathodi"; use e.g. "hathodi-dev" locally so
 * test uploads never mix with real ones), grouped by who owns it:
 *
 *   <root>/professionals/<PRF000025>/avatar
 *   <root>/professionals/<PRF000025>/gallery/<auto id>
 *   <root>/staff/<EMP0003>/avatar
 *   <root>/users/<userId>/avatar            (customers / anyone else)
 *   <root>/catalog/<auto id>
 */
export const cloudinaryFolders = {
  root: () => process.env.CLOUDINARY_FOLDER || "hathodi",
  professional: (professionalCode) => `${cloudinaryFolders.root()}/professionals/${professionalCode}`,
  professionalGallery: (professionalCode) => `${cloudinaryFolders.professional(professionalCode)}/gallery`,
  staff: (employeeCode) => `${cloudinaryFolders.root()}/staff/${employeeCode}`,
  user: (userId) => `${cloudinaryFolders.root()}/users/${userId}`,
  catalog: () => `${cloudinaryFolders.root()}/catalog`,
};

/**
 * Upload a Buffer (e.g. from a File in a Server Action) → { url, publicId, width, height }.
 *
 * @param {Buffer} buffer
 * @param {string | { folder: string, publicId?: string }} target - a folder, or a
 *   folder + fixed name. A fixed name (e.g. "avatar") overwrites the previous
 *   file in place, so replacing a photo never leaves an orphan behind; the
 *   returned URL carries a new version so browsers/CDN don't serve the old one.
 */
export function uploadImageBuffer(buffer, target) {
  const { folder, publicId } = typeof target === "string" ? { folder: target } : target;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        ...(publicId && { public_id: publicId, overwrite: true, invalidate: true }),
        // Phone photos can be huge — store a sane max size, auto format/quality.
        transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve({ url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height, bytes: result.bytes });
      }
    );
    stream.end(buffer);
  });
}

//Delete a previously uploaded image (e.g. when replacing an avatar)
export function deleteImage(publicId) {
  return cloudinary.uploader.destroy(publicId, { invalidate: true });
}

export default cloudinary;
