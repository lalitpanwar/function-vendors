/**
 * -------------------------------------
 * File: cloudinary-url.js
 *
 * Purpose: ask Cloudinary for a right-sized copy of an image instead of the
 * full upload — a 320px gallery thumbnail is ~15–30KB vs ~300KB+ for the
 * original. Cloudinary builds and CDN-caches each size on first request.
 *
 * Client-safe — pure string helpers. Non-Cloudinary URLs pass through.
 * -------------------------------------
 */

const PRESETS = {
  // Square tiles for grids; g_auto keeps the interesting part in frame.
  thumb: "c_fill,g_auto,w_320,h_320,q_auto,f_auto",
  // Round profile photos: square crop centred on the face, so a tall, wide or
  // huge upload always fills the circle properly (and stays ~10–20KB).
  avatar: "c_fill,g_face,w_512,h_512,q_auto,f_auto",
  // Full-screen viewer — big enough for phones/laptops, never the raw file.
  large: "c_limit,w_1400,h_1400,q_auto,f_auto",
};

export function cloudinaryImage(url, preset = "thumb") {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  const transform = PRESETS[preset] ?? preset;
  return url.replace("/upload/", `/upload/${transform}/`);
}
