/**
 * Client-safe image helper for Sanity-hosted images (no Sanity SDK needed).
 */

/**
 * Resized, auto-format URL for an image already on cdn.sanity.io.
 * Sanity's CDN does the resizing, so phones never download full-size photos.
 */
export function sanityImageUrl(url, { width, height, quality = 75 } = {}) {
  if (!url) return null;
  const params = new URLSearchParams({ auto: "format", q: String(quality) });
  if (width) params.set("w", String(width));
  if (height) {
    params.set("h", String(height));
    params.set("fit", "crop");
  }
  return `${url}?${params.toString()}`;
}
