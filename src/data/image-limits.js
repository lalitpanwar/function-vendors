// Image upload limits — shared by the upload UIs and the server-side checks
// so both say the same thing. Client-safe.
//
// The rule: every stored image is between 2KB and 300KB. People may pick
// bigger photos (up to 5MB, as the project brief requires); the browser
// shrinks them to fit before upload.

const KB = 1024;
const MB = 1024 * KB;

export const IMAGE_MAX_BYTES = 300 * KB;
export const IMAGE_MIN_BYTES = 2 * KB;
// Largest original someone may pick before in-browser compression.
export const IMAGE_MAX_ORIGINAL_BYTES = 5 * MB;
export const IMAGE_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

// Photos per vendor.
export const VENDOR_MAX_PHOTOS = 8;

/** "245 KB" / "1.2 MB" */
export function formatBytes(bytes) {
  if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / KB))} KB`;
}
