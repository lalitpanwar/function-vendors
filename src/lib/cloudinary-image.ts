/**
 * Cloudinary delivery URLs from a stored public_id. The database keeps only the
 * public_id (never a full URL); sizes are made on request with f_auto,q_auto,
 * so a phone gets a small WebP/AVIF instead of the original upload.
 *
 * Reads CLOUDINARY_CLOUD_NAME, so call it on the server (pass the URL down to
 * client components).
 */
const PRESETS = {
  /** Square tile for galleries and the admin form. */
  thumb: "c_fill,g_auto,w_400,h_400,q_auto,f_auto",
  /** Wide card / hero image. */
  card: "c_fill,g_auto,w_800,h_500,q_auto,f_auto",
  /** Vendor page cover: same 8:5 shape as the box (no second crop), sharp on high-density screens. */
  cover: "c_fill,g_auto,w_1600,h_1000,q_auto:good,f_auto",
  /** Small thumbnail in the full-screen viewer's strip. */
  strip: "c_fill,g_auto,w_160,h_120,q_auto,f_auto",
  /** Round profile photo, centred on the face. */
  avatar: "c_fill,g_face,w_256,h_256,q_auto,f_auto",
  /** Full-size viewer. */
  large: "c_limit,w_1400,h_1400,q_auto,f_auto",
} as const;

export type ImagePreset = keyof typeof PRESETS;

export function cloudinaryUrl(publicId: string | null | undefined, preset: ImagePreset = "thumb"): string | null {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (!publicId || !cloud) return null;
  return `https://res.cloudinary.com/${cloud}/image/upload/${PRESETS[preset]}/${publicId}`;
}
