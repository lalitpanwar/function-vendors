/**
 * -------------------------------------
 * File: seo-templates.js
 *
 * Purpose: the title / meta description / keywords for every public page,
 * generated from the page's own data. A page passes what it loaded
 * (profession, city, professionals…) and gets copy back — no per-page text
 * to maintain, and a new city, profession or professional is covered
 * automatically.
 *
 * Each function returns { title, description, keywords?, noindex? } — hand
 * it to buildMetadata() from lib/seo.js together with the page's path.
 *
 * Titles stay short (the site name is added by buildMetadata when it fits);
 * descriptions are written to be read in a search result, with the facts a
 * searcher compares: how many, where, from what price.
 *
 * Pure functions — no I/O.
 * -------------------------------------
 */

import { formatRupees, getPrimaryProfession, getStartingPrice } from "@/lib/profession-style";
import { clampText, DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";

const lower = (text) => text.toLowerCase();
const plural = (name) => `${name}s`;
const countOf = (n, singular) => `${n} ${n === 1 ? singular : `${singular}s`}`;

/** "A, B and C" */
function joinNames(names) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Lowest starting price across a list of professionals, or null. */
function lowestPrice(professionals) {
  const prices = professionals.map((p) => getStartingPrice(p.services)).filter((price) => price != null);
  return prices.length > 0 ? Math.min(...prices) : null;
}

const fromPrice = (amount) => (amount != null ? ` Prices start at ${formatRupees(amount)}.` : "");

export function homeSeo() {
  return {
    title: `${SITE_NAME} — Find Trusted Local Professionals`,
    description: DEFAULT_DESCRIPTION,
  };
}

/** /electrician — choose a city. `cities` = [{ city, count }]. */
export function professionSeo({ profession, cities }) {
  const name = lower(profession.name);
  const cityNames = cities.map(({ city }) => city.name);
  const extra = cityNames.length - 3;
  const where =
    cityNames.length === 0
      ? "near you"
      : extra > 0
        ? `in ${cityNames.slice(0, 3).join(", ")} and ${extra} more ${extra === 1 ? "city" : "cities"}`
        : `in ${joinNames(cityNames)}`;

  return {
    title: `Verified ${plural(profession.name)} Near You`,
    description: `Find verified ${plural(name)} ${where}. Every ${name} is checked on a call. Compare prices, service areas and reviews, then call directly.`,
    keywords: [
      `${name} near me`,
      `${name} services`,
      `best ${name}`,
      ...cityNames.slice(0, 5).map((c) => `${name} in ${c}`),
    ],
    noindex: cities.length === 0,
  };
}

/** /electrician/ghaziabad */
export function professionCitySeo({ profession, city, professionals }) {
  const name = lower(profession.name);
  const n = professionals.length;

  return {
    title:
      n > 0
        ? `${plural(profession.name)} in ${city.name} — ${n} Verified`
        : `${plural(profession.name)} in ${city.name}`,
    description:
      n > 0
        ? `${countOf(n, `verified ${name}`)} in ${city.name}.${fromPrice(lowestPrice(professionals))} See service areas and reviews, then call directly. No middlemen.`
        : `Find verified ${plural(name)} in ${city.name} on ${SITE_NAME}. We add checked professionals every week.`,
    keywords: [`${name} in ${city.name}`, `${name} near me`, `${city.name} ${name}`, `best ${name} in ${city.name}`],
    // A list with nobody on it isn't worth a search result.
    noindex: n === 0,
  };
}

/** /electrician/ghaziabad/indirapuram */
export function localitySeo({ profession, city, locality, professionals, isThin }) {
  const name = lower(profession.name);
  const n = professionals.length;
  const place = `${locality.name}, ${city.name}`;

  return {
    title: `${plural(profession.name)} in ${place}`,
    description:
      n > 0
        ? `${countOf(n, `verified ${name}`)} serving ${place}.${fromPrice(lowestPrice(professionals))} Compare prices and reviews, then call directly.`
        : `Find verified ${plural(name)} for ${place} on ${SITE_NAME}.`,
    keywords: [`${name} in ${locality.name}`, `${name} near ${locality.name}`, `${name} ${place}`],
    noindex: Boolean(isThin) || n === 0,
  };
}

/** /cities/ghaziabad — every service in a city. `professions` = [{ profession, count }]. */
export function citySeo({ city, professions }) {
  const names = professions.map(({ profession }) => profession.name);

  return {
    title: `Services in ${city.name} — Verified Professionals`,
    description:
      names.length > 0
        ? `Find verified ${joinNames(names.slice(0, 5).map((n) => lower(plural(n))))} in ${city.name}. Compare prices, check reviews and call directly.`
        : `Verified local professionals in ${city.name}, coming soon on ${SITE_NAME}.`,
    keywords: [
      `services in ${city.name}`,
      `home services ${city.name}`,
      ...names.slice(0, 5).map((n) => `${lower(n)} in ${city.name}`),
    ],
    noindex: names.length === 0,
  };
}

/** /cities — `statesWithCities` = [{ state, cities }]. */
export function citiesIndexSeo({ statesWithCities }) {
  const cityCount = statesWithCities.reduce((sum, entry) => sum + entry.cities.length, 0);

  return {
    title: "Cities We Serve — Find Professionals Near You",
    description: `Browse ${cityCount === 1 ? "the city" : `${cityCount} cities`} where ${SITE_NAME} has verified local professionals: electricians, plumbers, carpenters, painters and more.`,
  };
}

export function aboutSeo() {
  return {
    title: `About ${SITE_NAME} — How We Verify Professionals`,
    description: `${SITE_NAME} connects you with local professionals who are checked on an audio or video call before they are listed. See how verification works and how to contact them directly.`,
  };
}

/** /professionals — the directory. Filtered or paged views stay out of the index. */
export function searchSeo({ filtered }) {
  return {
    title: "Find a Professional — Search by Service and City",
    description:
      "Search verified local professionals by service and city. Compare experience, prices and ratings, then call directly.",
    noindex: Boolean(filtered),
  };
}

/** /professionals/<slug> */
export function profileSeo({ professional }) {
  const name = professional.user?.name || "Professional";
  const profession = getPrimaryProfession(professional)?.name ?? "Professional";
  const city = professional.serviceAreas?.[0]?.city?.name;
  const price = getStartingPrice(professional.services);
  const experience = professional.experience;

  const intro = [
    `${name} is a verified ${lower(profession)}${city ? ` in ${city}` : ""}`,
    experience != null && experience > 0 ? ` with ${countOf(experience, "year")} of experience` : "",
    ".",
    professional.totalReviews > 0
      ? ` Rated ${Number(professional.averageRating).toFixed(1)}/5 from ${countOf(professional.totalReviews, "review")}.`
      : "",
    price != null ? ` Services from ${formatRupees(price)}.` : "",
  ].join("");

  // A real bio adds colour; a one-word placeholder would only hurt the snippet.
  const bio = professional.bio?.trim();
  const description = bio && bio.length >= 40 ? `${intro} ${bio}` : `${intro} Call directly on ${SITE_NAME}.`;

  return {
    title: `${name} — ${profession}${city ? ` in ${city}` : ""}`,
    description: clampText(description),
    // Name-led only: the generic "<trade> in <city>" phrase belongs to the listing page.
    keywords: [`${name} ${lower(profession)}`, city ? `${name} ${city}` : name],
  };
}

/** /blog and /hi/blog — the lists. Paged views stay out of the index; an empty list too. */
export function blogIndexSeo({ lang = "en", filtered = false, empty = false }) {
  const copy =
    lang === "hi"
      ? {
          title: `${SITE_NAME} ब्लॉग — सही कारीगर चुनने की गाइड`,
          description:
            "बिजली मिस्त्री, प्लंबर, कारपेंटर और पेंटर कैसे चुनें, काम का रेट क्या होता है और किन बातों का ध्यान रखें। हिंदी में आसान गाइड।",
        }
      : {
          title: `${SITE_NAME} Blog — Guides for Hiring Local Professionals`,
          description:
            "Practical guides on hiring electricians, plumbers, carpenters and painters: what things cost, what to ask, and how to avoid common mistakes.",
        };
  return { ...copy, noindex: Boolean(filtered || empty) };
}

/** /blog/<slug> — the writer's own SEO fields win; otherwise the title and excerpt are used. */
export function blogPostSeo({ post }) {
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || `${post.title} — a guide on ${SITE_NAME}.`,
    keywords: post.category?.title ? [post.category.title] : undefined,
    noindex: Boolean(post.noindex),
  };
}

/** /blog/authors/<slug> and /hi/blog/authors/<slug>. */
export function blogAuthorSeo({ author, lang = "en" }) {
  const hindi = lang === "hi";
  const years =
    author.experienceYears > 0
      ? hindi
        ? ` ${author.experienceYears}+ वर्षों का अनुभव।`
        : ` ${author.experienceYears}+ years of experience.`
      : "";
  const fallback = hindi
    ? `${author.name}${author.role ? `, ${author.role}` : ""}।${years} ${SITE_NAME} ब्लॉग पर इनके सभी लेख पढ़ें।`
    : `${author.name}${author.role ? `, ${author.role}` : ""}.${years} Read all their articles on the ${SITE_NAME} blog.`;
  return {
    title: author.role ? `${author.name} — ${author.role}` : author.name,
    description: author.bio || fallback,
    noindex: author.posts.length === 0,
  };
}
