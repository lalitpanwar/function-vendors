import { BRAND_COLOR, DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";

// Web app manifest — lets phones "Add to Home screen" with the right name,
// icon and colours (and tells Google about the brand colour).
export default function manifest() {
  return {
    name: `${SITE_NAME} — Ghaziabad ke function vendors`,
    short_name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: BRAND_COLOR,
    lang: "hi-IN",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
