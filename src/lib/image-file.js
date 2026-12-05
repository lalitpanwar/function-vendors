/**
 * -------------------------------------
 * File: image-file.js
 *
 * Purpose: check an uploaded file really IS a JPEG/PNG/WebP image by its
 * first bytes ("magic numbers") — the browser-supplied MIME type and file
 * name are just labels a crafted request can fake.
 *
 * Server-only usage (works on a Node Buffer).
 * -------------------------------------
 */

import { IMAGE_ALLOWED_TYPES, IMAGE_MAX_BYTES, IMAGE_MIN_BYTES, formatBytes } from "@/data/image-limits";

/** @returns "image/jpeg" | "image/png" | "image/webp" | null */
export function sniffImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

/**
 * One server-side check for every image upload (gallery, profile photo,
 * catalog): present, an allowed type, between IMAGE_MIN_BYTES and
 * IMAGE_MAX_BYTES (2KB–300KB), and really an image by its bytes.
 *
 * @returns {Promise<{ buffer: Buffer, error: null } | { buffer: null, error: string }>}
 */
export async function readUploadedImage(file) {
  if (!file || typeof file === "string" || file.size === 0) {
    return { buffer: null, error: "Please choose a photo." };
  }
  if (!IMAGE_ALLOWED_TYPES.includes(file.type)) {
    return { buffer: null, error: "Only JPG, PNG or WebP photos are allowed." };
  }
  if (file.size > IMAGE_MAX_BYTES) {
    return { buffer: null, error: `Photo is too large (max ${formatBytes(IMAGE_MAX_BYTES)}).` };
  }
  if (file.size < IMAGE_MIN_BYTES) {
    return { buffer: null, error: "This photo is too small or empty." };
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!sniffImageType(buffer)) {
    return { buffer: null, error: "This file isn't a JPG, PNG or WebP photo." };
  }
  return { buffer, error: null };
}
