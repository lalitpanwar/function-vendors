/**
 * -------------------------------------
 * File: seo.js
 *
 * Purpose: one place for site-wide SEO constants — name, default copy,
 * brand colour and the third-party IDs that come from env — so the root
 * metadata, manifest, OG images and JSON-LD all say the same thing.
 *
 * Client-safe — constants only (NEXT_PUBLIC_* env is inlined at build).
 * -------------------------------------
 */

export const SITE_NAME = "Hathodi";
export const SITE_NAME_HI = "हथौड़ी";

export const SITE_TAGLINE = "Find trusted local professionals near you";

export const DEFAULT_DESCRIPTION =
  "Find verified electricians, plumbers, carpenters, painters and more near you. Every professional is checked on a call — compare prices and service areas, then call them directly.";

export const DEFAULT_KEYWORDS = [
  "electrician near me",
  "plumber near me",
  "carpenter near me",
  "painter near me",
  "verified professionals",
  "local services India",
  "home repair",
  "karigar",
  "Hathodi",
];

// Same values as the --brand* variables in app/globals.css (OG images and emails cannot read CSS variables).
// Logo tile / hammer: the one purple, same as --logo in globals.css.
export const LOGO_COLOR = "#6a3fd6";
export const BRAND_COLOR = "#111827";
export const BRAND_COLOR_DEEP = "#000000";
export const BRAND_SOFT_COLOR = "#f5f5f6";
export const BRAND_LINE_COLOR = "#e5e7eb";

// Google Tag Manager container (GTM-XXXXXXX). Unset = no GTM is loaded.
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "";

// Google Search Console "HTML tag" verification code (content="…" only).
export const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "";

/**
 * Page metadata with matching Open Graph + Twitter fields, so a shared link
 * (WhatsApp, Facebook, X) shows THIS page's title — child `openGraph`
 * replaces the root one entirely, hence siteName/locale/type are repeated.
 *
 * @example
 *   export const metadata = withSocial({ title: "About | Hathodi", description: "…", alternates: { canonical: "/about" } });
 */
// The site-wide share image (app/opengraph-image.jsx). A page's own
// `openGraph` object replaces the inherited one — image included — so it's
// added back here; a route with its own opengraph-image file still wins.
const DEFAULT_SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
};

/**
 * @param options.defaultImage false on routes that ship their own
 *   opengraph-image file (e.g. professional profiles), so theirs is used.
 */
export function withSocial(meta, { defaultImage = true } = {}) {
  const url = meta.alternates?.canonical;
  return {
    ...meta,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      title: meta.title,
      description: meta.description,
      ...(url && { url }),
      ...(defaultImage && { images: [DEFAULT_SHARE_IMAGE] }),
      ...meta.openGraph,
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      ...(defaultImage && { images: [DEFAULT_SHARE_IMAGE.url] }),
      ...meta.twitter,
    },
  };
}

// ---------------------------------------------------------------------------
// Automatic page metadata
// ---------------------------------------------------------------------------

const TITLE_MAX = 62;
const DESCRIPTION_MAX = 160;

/** Collapses whitespace and cuts at a word boundary with "…" when too long. */
export function clampText(text, max = DESCRIPTION_MAX) {
  const clean = String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6))}…`;
}

/** "<title> | Hathodi" — the suffix is dropped when it would push the title past ~62 characters. */
export function buildTitle(title) {
  if (title.includes(SITE_NAME)) return clampText(title, TITLE_MAX);
  const full = `${title} | ${SITE_NAME}`;
  return full.length <= TITLE_MAX ? full : clampText(title, TITLE_MAX);
}

/**
 * Complete metadata for a page, built from plain facts:
 *   title, description  — written by a template in lib/seo-templates.js
 *   path                — the page's own path; becomes the canonical URL
 *   keywords            — optional
 *   noindex             — keep out of search results (thin or private pages)
 *   image               — this page's own share image URL (else the site default)
 *   languages           — { "hi-IN": "/path" } translations, emitted as hreflang
 *   openGraph           — extra Open Graph fields (e.g. type "article", dates)
 * Title, meta description, canonical, robots, Open Graph and Twitter are all
 * set together, so they can't drift apart.
 */
export function buildMetadata({
  title,
  description,
  path,
  keywords,
  noindex = false,
  defaultImage = true,
  image,
  languages,
  openGraph,
}) {
  const fullTitle = buildTitle(title);
  const meta = withSocial(
    {
      title: fullTitle,
      description: clampText(description),
      ...(keywords?.length && { keywords }),
      alternates: { canonical: path, ...(languages && { languages }) },
      ...(noindex && { robots: { index: false, follow: true } }),
      openGraph: { ...(image && { images: [{ url: image, width: 1200, height: 630 }] }), ...openGraph },
      ...(image && { twitter: { images: [image] } }),
    },
    { defaultImage: defaultImage && !image },
  );
  // `absolute` stops the root title template from adding the site name twice.
  return { ...meta, title: { absolute: fullTitle } };
}
