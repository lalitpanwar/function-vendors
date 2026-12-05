/**
 * -------------------------------------
 * File: compress-image.js
 *
 * Purpose: shrink a photo in the browser BEFORE uploading it, down to a
 * byte budget (300KB for every upload — see src/data/image-limits.js). Phone
 * camera photos are 2–8MB; this turns them into a WebP (JPEG fallback) of
 * at most `maxSide` px that fits the budget, so uploads are quick on mobile
 * data and storage stays small. The person never has to resize anything.
 *
 * Client-only (canvas).
 * -------------------------------------
 */

import { IMAGE_MAX_BYTES } from "@/data/image-limits";

const QUALITY_STEPS = [0.82, 0.72, 0.62, 0.52, 0.42];
const SCALE_STEP = 0.8; // shrink dimensions by 20% when quality alone isn't enough
const MIN_SIDE = 480; // never shrink below this while chasing the budget

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function draw(bitmap, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  // Transparent PNGs would turn black as JPEG — paint white underneath.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  return canvas;
}

async function encode(canvas, quality) {
  const webp = await canvasToBlob(canvas, "image/webp", quality);
  if (webp && webp.type === "image/webp") return webp;
  return canvasToBlob(canvas, "image/jpeg", quality);
}

/**
 * @returns {Promise<File|null>} a file of at most `maxBytes`, or null if the
 *   image can't be decoded or can't be brought under the budget.
 */
export async function compressImage(file, { maxSide = 1600, maxBytes = IMAGE_MAX_BYTES, quality } = {}) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return null;
  }

  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    let width = Math.round(bitmap.width * scale);
    let height = Math.round(bitmap.height * scale);

    // Already small enough in bytes and pixels — upload as it is.
    if (scale === 1 && file.size <= maxBytes) return file;

    const qualities = quality ? [quality, ...QUALITY_STEPS.filter((q) => q < quality)] : QUALITY_STEPS;

    for (;;) {
      const canvas = draw(bitmap, width, height);
      for (const q of qualities) {
        const blob = await encode(canvas, q);
        if (blob && blob.size <= maxBytes) {
          const ext = blob.type === "image/webp" ? "webp" : "jpg";
          return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + ext, { type: blob.type });
        }
      }
      if (Math.max(width, height) * SCALE_STEP < MIN_SIDE) return null;
      width = Math.round(width * SCALE_STEP);
      height = Math.round(height * SCALE_STEP);
    }
  } finally {
    bitmap.close?.();
  }
}

/** Pixel size of an image file, or null if the browser can't decode it. */
export async function readImageSize(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close?.();
    return size;
  } catch {
    return null;
  }
}
