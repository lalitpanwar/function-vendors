import { ImageResponse } from "next/og";

import { OgCheckIcon, OgHammerIcon } from "@/components/seo/OgHammerIcon";
import { OG_FONT_FAMILY, loadOgFonts } from "@/lib/og-fonts";
import { formatRupees, getPrimaryProfession, getStartingPrice } from "@/lib/profession-style";
import { extractProfessionalCodeFromSlug } from "@/lib/professional-slug";
import { BRAND_COLOR, SITE_NAME, BRAND_SOFT_COLOR, BRAND_LINE_COLOR } from "@/lib/seo";
import { getProfessionalDetail } from "@/services/marketplace/get-professional-detail.service";

// Share card for one professional — what shows up when a customer sends the
// profile link on WhatsApp: photo, name, trade, city, verified, price.
export const alt = "Verified professional on Hathodi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function initials(name) {
  return (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

// Satori can't decode WebP/AVIF — ask Cloudinary for a small square JPEG.
function avatarSrc(url) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) return null;
  return url.replace("/upload/", "/upload/c_fill,g_face,w_320,h_320,f_jpg,q_80/");
}

export default async function Image({ params }) {
  const { slug } = await params;
  const code = extractProfessionalCodeFromSlug(slug);
  const [professional, fonts] = await Promise.all([code ? getProfessionalDetail(code) : null, loadOgFonts()]);

  const name = professional?.user?.name || "Verified professional";
  const profession = (professional && getPrimaryProfession(professional)?.name) || "Professional";
  const area = professional?.serviceAreas?.[0];
  const place = area ? [area.locality?.name, area.city?.name].filter(Boolean).join(", ") : null;
  const price = professional ? getStartingPrice(professional.services) : null;
  const rating =
    professional?.totalReviews > 0 ? `${professional.averageRating.toFixed(1)} ★ (${professional.totalReviews})` : null;
  const photo = avatarSrc(professional?.user?.avatarUrl);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: BRAND_SOFT_COLOR,
        fontFamily: OG_FONT_FAMILY,
        fontWeight: 500,
        color: "#111827",
      }}
    >
      <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 56, padding: "0 80px" }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} width={280} height={280} style={{ borderRadius: 999, border: "8px solid white" }} alt="" />
        ) : (
          <div
            style={{
              width: 280,
              height: 280,
              borderRadius: 999,
              background: "white",
              border: `8px solid ${BRAND_LINE_COLOR}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 104,
              fontWeight: 800,
              color: BRAND_COLOR,
            }}
          >
            {initials(name)}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              alignSelf: "flex-start",
              padding: "8px 20px",
              borderRadius: 999,
              background: "#dcfce7",
              color: "#15803d",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            <OgCheckIcon size={26} color="#15803d" />
            Verified by Hathodi
          </div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1.5 }}>{name}</div>
          <div style={{ display: "flex", fontSize: 40, color: "#374151" }}>
            {place ? `${profession} · ${place}` : profession}
          </div>
          <div style={{ display: "flex", gap: 28, fontSize: 32, color: "#374151" }}>
            {price != null && <div style={{ display: "flex" }}>{`Starts at ${formatRupees(price)}`}</div>}
            {rating && <div style={{ display: "flex" }}>{rating}</div>}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "28px 80px",
          background: BRAND_COLOR,
          color: "white",
          fontSize: 32,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <OgHammerIcon size={34} />
          </div>
          <div style={{ fontWeight: 800 }}>{SITE_NAME}</div>
        </div>
        <div style={{ opacity: 0.9 }}>Call or WhatsApp directly</div>
      </div>
    </div>,
    { ...size, fonts },
  );
}
