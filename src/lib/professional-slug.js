import { slugify } from "@/lib/slugify";

// A professional's public profile slug is name + code, computed on the fly
// (no stored slug field) — e.g. "suraj-kumar-prf000003". The code is what's
// actually looked up; the name portion is a decorative SEO/readability aid,
// so a stale name in an old shared link still resolves (see
// extractProfessionalCodeFromSlug), it just gets redirected to the current
// canonical slug.
export function buildProfessionalSlug({ name, professionalCode }) {
  const namePart = slugify(name || "professional");
  return `${namePart}-${professionalCode.toLowerCase()}`;
}

// professionalCode is always "PRF" + 6 digits (see generateNextProfessionalCode
// in create-professional.service.js) — extract it from the end of the slug.
export function extractProfessionalCodeFromSlug(slug) {
  const match = /(?:^|-)(prf\d{6})$/i.exec(slug || "");
  return match ? match[1].toUpperCase() : null;
}
