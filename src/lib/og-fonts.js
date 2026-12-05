/**
 * -------------------------------------
 * File: og-fonts.js
 *
 * Purpose: fonts for the share (Open Graph) images rendered with next/og.
 * Its built-in font has no bold weight, no Devanagari (Hindi names) and no
 * ₹ — so the brand's Plus Jakarta Sans plus Mukta (Devanagari) ship with
 * the repo in src/assets/og-fonts (SIL Open Font License) and are read
 * from disk once per server process.
 *
 * Server-only (node:fs).
 * -------------------------------------
 */

import { readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "src/assets/og-fonts");

let fontsPromise;

export function loadOgFonts() {
  fontsPromise ??= Promise.all([
    readFile(join(dir, "PlusJakartaSans-Medium.ttf")),
    readFile(join(dir, "PlusJakartaSans-ExtraBold.ttf")),
    readFile(join(dir, "Mukta-Bold.ttf")),
  ]).then(([medium, extraBold, mukta]) => [
    { name: "Jakarta", data: medium, weight: 500, style: "normal" },
    { name: "Jakarta", data: extraBold, weight: 800, style: "normal" },
    // Fallback for Hindi names and ₹ — Satori uses it for glyphs Jakarta lacks.
    { name: "Mukta", data: mukta, weight: 700, style: "normal" },
  ]);
  return fontsPromise;
}

export const OG_FONT_FAMILY = "Jakarta, Mukta";
