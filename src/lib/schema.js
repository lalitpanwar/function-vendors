/**
 * -------------------------------------
 * File: schema.js
 *
 * Purpose: schema.org (JSON-LD) builders for every public page. Pages hand in
 * their data and get structured data back — nothing is typed per page, so a
 * new profession, city or professional gets correct markup automatically.
 *
 * Pair with <JsonLd data={…} /> (components/seo/JsonLd.jsx).
 *
 * The site-wide Organization and WebSite nodes live in
 * components/seo/SiteJsonLd.jsx; pages point at them with `@id`.
 *
 * Pure functions — no I/O.
 * -------------------------------------
 */

import { formatServiceArea } from "@/lib/format-service-area";
import { getPrimaryProfession, getServicesFor, getStartingPrice } from "@/lib/profession-style";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { ROUTES } from "@/lib/routes";
import { SITE_URL } from "@/lib/site-url";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const absoluteUrl = (path) => `${SITE_URL}${path === "/" ? "" : path}`;

/** Wraps nodes into one `@graph` document (falsy nodes are dropped). */
export function schemaGraph(...nodes) {
  return { "@context": "https://schema.org", "@graph": nodes.flat().filter(Boolean) };
}

/**
 * The page itself. `type` is WebPage, CollectionPage (listings) or AboutPage.
 * `mainEntity` is usually an ItemList node.
 */
export function webPageNode({ type = "WebPage", path, name, description, about, mainEntity, inLanguage = "en-IN" }) {
  return {
    "@type": type,
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    inLanguage,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    ...(about && { about }),
    ...(mainEntity && { mainEntity }),
  };
}

/** Simple list of links: items = [{ name, path }]. */
export function itemListNode(items) {
  return {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

/** One professional as a schema.org ProfessionalService (used in lists and on the profile). */
export function professionalNode(professional, { professionId } = {}) {
  const slug = buildProfessionalSlug({
    name: professional.user?.name,
    professionalCode: professional.professionalCode,
  });
  const price = getStartingPrice(getServicesFor(professional, professionId));
  const trades = (professional.professions ?? []).map((p) => p.profession.name);
  const cities = [...new Set((professional.serviceAreas ?? []).map((a) => a.city?.name).filter(Boolean))];

  return {
    "@type": "ProfessionalService",
    name: professional.user?.name,
    url: absoluteUrl(ROUTES.marketplace.professionalProfile(slug)),
    ...(professional.user?.avatarUrl && { image: professional.user.avatarUrl }),
    ...(trades.length > 0 && { knowsAbout: trades }),
    ...(cities.length > 0 && { areaServed: cities.map((name) => ({ "@type": "City", name })) }),
    ...(price != null && { priceRange: `From ₹${price}` }),
    ...(professional.totalReviews > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: Number(professional.averageRating),
        reviewCount: professional.totalReviews,
        bestRating: 5,
        worstRating: 1,
      },
    }),
  };
}

/** Rich list of professionals, in the order shown on the page. */
export function professionalListNode(professionals, options) {
  return {
    "@type": "ItemList",
    numberOfItems: professionals.length,
    itemListElement: professionals.map((professional, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: professionalNode(professional, options),
    })),
  };
}

/** A listing page (profession, profession+city, locality, city, cities…). */
export function collectionPageNode({ path, name, description, items, about, inLanguage }) {
  return webPageNode({
    type: "CollectionPage",
    path,
    name,
    description,
    about,
    mainEntity: items,
    inLanguage,
  });
}

/** The full profile document: the ProfessionalService with offers and reviews. */
export function profileSchema({ professional, path, reviews }) {
  const profession = getPrimaryProfession(professional);
  const base = professionalNode(professional);

  return schemaGraph(
    webPageNode({
      type: "ProfilePage",
      path,
      name: `${professional.user?.name} — ${profession?.name ?? "Professional"}`,
      description: professional.bio || undefined,
      about: { "@id": `${absoluteUrl(path)}#professional` },
    }),
    {
      ...base,
      "@id": `${absoluteUrl(path)}#professional`,
      url: absoluteUrl(path),
      description: professional.bio || undefined,
      // Contact details stay behind the OTP unlock, so no telephone/address here.
      areaServed: base.areaServed ?? [{ "@type": "City", name: formatServiceArea(professional.serviceAreas) }],
      ...(professional.services?.length > 0 && {
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${profession?.name ?? "Services"} offered`,
          itemListElement: professional.services.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.service?.name },
            ...(s.price != null && { price: Number(s.price), priceCurrency: "INR" }),
          })),
        },
      }),
      // Only reviews staff approved reach this point (see getPublicReviews).
      ...(reviews?.count > 0 && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: reviews.average,
          reviewCount: reviews.count,
          bestRating: 5,
          worstRating: 1,
        },
        review: reviews.latest
          .filter((r) => r.review)
          .map((r) => ({
            "@type": "Review",
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
            author: { "@type": "Person", name: r.author },
            reviewBody: r.review,
            datePublished: new Date(r.date).toISOString().slice(0, 10),
          })),
      }),
    },
  );
}

/** A blog article (BlogPosting) with its own page node. */
export function blogPostingSchema({ post, path, locale, description }) {
  return schemaGraph({
    "@type": "BlogPosting",
    "@id": `${absoluteUrl(path)}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(path) },
    url: absoluteUrl(path),
    headline: post.title,
    description,
    inLanguage: locale,
    datePublished: post.publishedAt,
    dateModified: post._updatedAt ?? post.publishedAt,
    ...(post.cover?.url && { image: [post.cover.url] }),
    ...(post.category?.title && { articleSection: post.category.title }),
    author: post.author?.name
      ? {
          "@type": "Person",
          name: post.author.name,
          ...(post.author.slug && { url: absoluteUrl(ROUTES.marketplace.blogAuthor(post.author.slug, post.language)) }),
          ...(post.author.role && { jobTitle: post.author.role }),
          ...(post.author.bio && { description: post.author.bio }),
          ...(post.author.image && { image: post.author.image }),
          ...(post.author.links?.length > 0 && { sameAs: post.author.links.map((l) => l.href) }),
        }
      : { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": WEBSITE_ID },
  });
}

/** An author's page: a ProfilePage whose main entity is the Person, plus the list of their articles. */
export function authorPageSchema({ author, path, locale, description, posts }) {
  return schemaGraph(
    webPageNode({
      type: "ProfilePage",
      path,
      name: author.name,
      description,
      inLanguage: locale,
      about: { "@id": `${absoluteUrl(path)}#person` },
    }),
    {
      "@type": "Person",
      "@id": `${absoluteUrl(path)}#person`,
      name: author.name,
      url: absoluteUrl(path),
      ...(author.role && { jobTitle: author.role }),
      ...(author.bio && { description: author.bio }),
      ...(author.image && { image: author.image }),
      ...(author.links?.length > 0 && { sameAs: author.links.map((l) => l.href) }),
    },
    posts.length > 0 &&
      itemListNode(posts.map((p) => ({ name: p.title, path: ROUTES.marketplace.blogPost(p.slug, p.language) }))),
  );
}
