// Image upload limits — shared by the upload UIs and the server-side checks
// so both say the same thing. Client-safe.
//
// The rule: every stored image is between 2KB and 300KB, and one
// professional's gallery holds at most 5MB in total. People may pick bigger
// photos (up to 10MB); the browser shrinks them to fit before upload.
//
//   5MB / 300KB (worst case)  ≈ 17 photos
//   5MB / ~200KB (typical)    ≈ 25 photos
// GALLERY_MAX_PHOTOS caps the count so profile pages stay light either way.

const KB = 1024;
const MB = 1024 * KB;

// ---- every uploaded image (gallery, profile photo, catalog) ----
export const IMAGE_MAX_BYTES = 300 * KB;
export const IMAGE_MIN_BYTES = 2 * KB;
// Largest original someone may pick before in-browser compression.
export const IMAGE_MAX_ORIGINAL_BYTES = 10 * MB;
export const IMAGE_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

// ---- gallery ("photos of work") ----
export const GALLERY_TOTAL_BYTES = 5 * MB;
export const GALLERY_MAX_PHOTOS = 20;

// How many thumbnails the public profile shows before "View more".
export const GALLERY_PREVIEW_COUNT = 5;

// Smaller than this looks blurry in the gallery viewer.
export const GALLERY_MIN_SIDE = 300;

export const GALLERY_CAPTION_MAX = 80;

// Back-compat names used by the gallery UI/service.
export const GALLERY_MAX_ORIGINAL_BYTES = IMAGE_MAX_ORIGINAL_BYTES;
export const GALLERY_MAX_BYTES = IMAGE_MAX_BYTES;
export const GALLERY_ALLOWED_TYPES = IMAGE_ALLOWED_TYPES;
export const GALLERY_ALLOWED_EXTENSIONS = IMAGE_ALLOWED_EXTENSIONS;

/** "245 KB" / "1.2 MB" */
export function formatBytes(bytes) {
  if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / KB))} KB`;
}
