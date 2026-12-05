import { ImageResponse } from "next/og";

import { BRAND_COLOR, LOGO_COLOR, SITE_NAME } from "@/lib/seo";

// Default share image for every page that doesn't have its own (WhatsApp,
// Facebook previews). Uses system fonts only, so it needs no font files.
export const alt = `${SITE_NAME} — Ghaziabad ke function vendors`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: BRAND_COLOR,
          color: "#fff",
        }}
      >
        <div style={{ width: 96, height: 12, background: LOGO_COLOR, marginBottom: 40 }} />
        <div style={{ fontSize: 88, fontWeight: 700 }}>{SITE_NAME}</div>
        <div style={{ fontSize: 40, marginTop: 24, opacity: 0.85 }}>
          Marriage hall, tent, halwai, DJ — rate aur phone number
        </div>
      </div>
    ),
    size,
  );
}
