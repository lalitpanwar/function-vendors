import { ImageResponse } from "next/og";

import { OgCheckIcon, OgHammerIcon } from "@/components/seo/OgHammerIcon";
import { OG_FONT_FAMILY, loadOgFonts } from "@/lib/og-fonts";
import { BRAND_COLOR, BRAND_COLOR_DEEP, SITE_NAME } from "@/lib/seo";

// Default share image for every page that doesn't have its own (WhatsApp,
// Facebook, X, LinkedIn previews). Built once at build time.
export const alt = `${SITE_NAME} — find trusted local professionals near you`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const fonts = await loadOgFonts();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: `linear-gradient(135deg, ${BRAND_COLOR} 0%, ${BRAND_COLOR_DEEP} 100%)`,
          color: "white",
          fontFamily: OG_FONT_FAMILY,
          fontWeight: 500,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 24,
              background: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <OgHammerIcon />
          </div>
          <div style={{ fontSize: 56, fontWeight: 800 }}>{SITE_NAME}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            Find trusted local professionals near you
          </div>
          <div style={{ fontSize: 32, opacity: 0.85 }}>
            Electricians · Plumbers · Carpenters · Painters — verified on a call
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, fontSize: 26 }}>
          {["Verified on call", "Prices upfront", "Call or WhatsApp directly"].map((text) => (
            <div
              key={text}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 22px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.16)",
              }}
            >
              <OgCheckIcon size={24} color="white" />
              {text}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
