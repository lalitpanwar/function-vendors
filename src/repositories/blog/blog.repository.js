/**
 * -------------------------------------
 * File: blog.repository.js
 *
 * Purpose: GROQ reads for blog posts stored in Sanity. Only published posts
 * whose publish date has arrived are ever returned (so scheduling works).
 *
 * NOTE: No business logic here — shaping and rules live in blog.service.js.
 * -------------------------------------
 */

import { sanityFetch } from "@/lib/sanity/client";

const LIVE = `_type == "post" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()`;

// Author text in the page's language: Hindi when asked for and filled in, else English.
// `lang` is a GROQ expression that evaluates to "en" or "hi" at the place it is used.
const localised = (field, hindiField, lang) =>
  `"${field}": select(${lang} == "hi" => coalesce(${hindiField}, ${field}), ${field})`;

// What a list card needs.
const CARD = `
  _id,
  title,
  "slug": slug.current,
  language,
  translationKey,
  excerpt,
  publishedAt,
  _updatedAt,
  "category": category->{ title, "slug": slug.current },
  "author": author->{ ${localised("name", "nameHi", "^.language")}, ${localised("role", "roleHi", "^.language")}, "slug": slug.current, "image": image.asset->url },
  "cover": coverImage{
    alt,
    "url": asset->url,
    "width": asset->metadata.dimensions.width,
    "height": asset->metadata.dimensions.height
  }
`;

const LANGUAGE_FILTER = `($lang == "all" || language == $lang)`;

export async function findPosts({ lang, from, to }) {
  return sanityFetch(
    `{
      "posts": *[${LIVE} && ${LANGUAGE_FILTER}] | order(publishedAt desc) [$from...$to] { ${CARD} },
      "total": count(*[${LIVE} && ${LANGUAGE_FILTER}])
    }`,
    { lang, from, to },
  );
}

export async function findPostBySlug(slug) {
  return sanityFetch(
    `*[${LIVE} && slug.current == $slug][0] {
      ${CARD},
      seoTitle,
      seoDescription,
      noindex,
      "advisor": select(advisor.consent == true => advisor{ professionalCode, name, trade }),
      "author": author->{ ${localised("name", "nameHi", "^.language")}, ${localised("role", "roleHi", "^.language")}, ${localised("bio", "bioHi", "^.language")}, "slug": slug.current, experienceYears, links, "image": image.asset->url },
      body[]{
        ...,
        _type == "image" => {
          ...,
          "url": asset->url,
          "width": asset->metadata.dimensions.width,
          "height": asset->metadata.dimensions.height
        }
      },
      "translations": *[${LIVE} && translationKey == ^.translationKey && language != ^.language] {
        title, language, "slug": slug.current
      }
    }`,
    { slug },
  );
}

export async function findRelatedPosts({ language, excludeId, limit }) {
  return sanityFetch(
    `*[${LIVE} && language == $language && _id != $excludeId] | order(publishedAt desc) [0...$limit] { ${CARD} }`,
    { language, excludeId, limit },
  );
}

/** Every live post, slimmed down for the sitemap. */
export async function findSitemapPosts() {
  return sanityFetch(
    `*[${LIVE}] | order(publishedAt desc) { "slug": slug.current, language, translationKey, _updatedAt }`,
  );
}

/** One author with their live posts in one language. */
export async function findAuthorBySlug({ slug, lang }) {
  return sanityFetch(
    `*[_type == "author" && slug.current == $slug][0] {
      _id,
      ${localised("name", "nameHi", "$lang")},
      ${localised("role", "roleHi", "$lang")},
      ${localised("bio", "bioHi", "$lang")},
      experienceYears,
      links,
      _updatedAt,
      "slug": slug.current,
      "image": image.asset->url,
      "posts": *[${LIVE} && author._ref == ^._id && language == $lang] | order(publishedAt desc) { ${CARD} },
      "languages": array::unique(*[${LIVE} && author._ref == ^._id].language)
    }`,
    { slug, lang },
  );
}

/** Authors that have at least one live post, with the languages they write in — for the sitemap. */
export async function findSitemapAuthors() {
  return sanityFetch(
    `*[_type == "author" && defined(slug.current)] {
      "slug": slug.current,
      _updatedAt,
      "languages": array::unique(*[${LIVE} && author._ref == ^._id].language)
    }[count(languages) > 0]`,
  );
}
