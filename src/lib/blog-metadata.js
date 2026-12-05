/**
 * -------------------------------------
 * File: blog-metadata.js
 *
 * Purpose: Next.js metadata for the blog pages, shared by the English
 * (/blog…) and Hindi (/hi/blog…) routes so both are built the same way.
 *
 * Every URL is its own canonical; hreflang links each language version to
 * the other, with English as x-default. Server-only.
 * -------------------------------------
 */

import { getBlogLanguage } from "@/data/blog";
import { ROUTES } from "@/lib/routes";
import { BLOG_ENABLED } from "@/lib/sanity/config";
import { sanityImageUrl } from "@/lib/sanity/image";
import { buildMetadata } from "@/lib/seo";
import { blogAuthorSeo, blogIndexSeo, blogPostSeo } from "@/lib/seo-templates";
import { getBlogIndex } from "@/services/blog/blog.service";

const NOT_FOUND = { title: "Article not found", robots: { index: false } };

export async function blogIndexMetadata({ lang, page }) {
  if (!BLOG_ENABLED) return NOT_FOUND;

  const [here, en, hi] = await Promise.all([
    getBlogIndex({ lang, page: 1 }),
    getBlogIndex({ lang: "en", page: 1 }),
    getBlogIndex({ lang: "hi", page: 1 }),
  ]);

  // Point the two lists at each other only when both really have articles.
  const languages =
    en.total > 0 && hi.total > 0
      ? {
          [getBlogLanguage("en").locale]: ROUTES.marketplace.blogIndex("en"),
          [getBlogLanguage("hi").locale]: ROUTES.marketplace.blogIndex("hi"),
          "x-default": ROUTES.marketplace.blogIndex("en"),
        }
      : undefined;

  return buildMetadata({
    ...blogIndexSeo({ lang, filtered: Boolean(page && page !== "1"), empty: here.total === 0 }),
    path: ROUTES.marketplace.blogIndex(lang),
    languages,
    openGraph: { locale: getBlogLanguage(lang).locale.replace("-", "_") },
  });
}

/** `lang` is the language of the route being served; a post in the other language is redirected, not indexed here. */
export function blogPostMetadata({ post, lang }) {
  if (!BLOG_ENABLED || !post || post.language !== lang) return NOT_FOUND;

  const language = getBlogLanguage(post.language);
  const path = ROUTES.marketplace.blogPost(post.slug, post.language);
  const translations = post.translations ?? [];
  const english = post.language === "en" ? { slug: post.slug } : translations.find((t) => t.language === "en");

  const languages =
    translations.length > 0
      ? {
          [language.locale]: path,
          ...Object.fromEntries(
            translations.map((t) => [
              getBlogLanguage(t.language).locale,
              ROUTES.marketplace.blogPost(t.slug, t.language),
            ]),
          ),
          ...(english && { "x-default": ROUTES.marketplace.blogPost(english.slug, "en") }),
        }
      : undefined;

  return buildMetadata({
    ...blogPostSeo({ post }),
    path,
    languages,
    image: post.cover?.url ? sanityImageUrl(post.cover.url, { width: 1200, height: 630 }) : undefined,
    openGraph: {
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt,
      ...(post.author?.name && { authors: [post.author.name] }),
      locale: language.locale.replace("-", "_"),
    },
  });
}

/** An author page. `author.languages` lists the languages they have articles in. */
export function blogAuthorMetadata({ author, lang }) {
  if (!BLOG_ENABLED || !author) return { title: "Author not found", robots: { index: false } };

  const language = getBlogLanguage(lang);
  const path = ROUTES.marketplace.blogAuthor(author.slug, lang);
  const both = author.languages?.includes("en") && author.languages?.includes("hi");

  return buildMetadata({
    ...blogAuthorSeo({ author, lang }),
    path,
    languages: both
      ? {
          [getBlogLanguage("en").locale]: ROUTES.marketplace.blogAuthor(author.slug, "en"),
          [getBlogLanguage("hi").locale]: ROUTES.marketplace.blogAuthor(author.slug, "hi"),
          "x-default": ROUTES.marketplace.blogAuthor(author.slug, "en"),
        }
      : undefined,
    image: author.image ? sanityImageUrl(author.image, { width: 1200, height: 630 }) : undefined,
    openGraph: { type: "profile", locale: language.locale.replace("-", "_") },
  });
}
