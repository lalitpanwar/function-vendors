/**
 * -------------------------------------
 * File: request-ip.js
 *
 * Purpose: best-effort client IP + user agent for the current request, for
 * abuse limits (OTP sends, login attempts). Behind a proxy/CDN the first
 * x-forwarded-for entry is the client.
 *
 * Server-only — uses next/headers.
 * -------------------------------------
 */

import { headers } from "next/headers";

export async function getRequestClient() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return { ip, userAgent: h.get("user-agent")?.slice(0, 300) ?? null };
}
