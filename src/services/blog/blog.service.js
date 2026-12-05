/**
 * -------------------------------------
 * File: blog.service.js
 *
 * Purpose: blog pages' data — paged list, one post (with its translations
 * and reading time), related posts, sitemap entries.
 *
 * NOTE: No queries here (see blog.repository.js). Everything degrades to
 * "nothing found" when the blog isn't configured or Sanity is unreachable.
 * -------------------------------------
 */

import { toPlainText } from "@portabletext/react";
import { cache } from "react";

import { getPrimaryProfession } from "@/lib/profession-style";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { ROUTES } from "@/lib/routes";
import { getProfessionalDetail } from "@/services/marketplace/get-professional-detail.service";
import { BLOG_LANGUAGE_CODES, BLOG_PAGE_SIZE, BLOG_RELATED_COUNT, WORDS_PER_MINUTE } from "@/data/blog";
import {
  findAuthorBySlug,
  findPostBySlug,
  findPosts,
  findRelatedPosts,
  findSitemapAuthors,
  findSitemapPosts,
} from "@/repositories/blog/blog.repository";

/** "hi" for Hindi; anything else is English (the default list). */
export function normaliseBlogLanguage(value) {
  return value === "hi" ? "hi" : "en";
}

export async function getBlogIndex({ lang, page }) {
  const language = normaliseBlogLanguage(lang);
  const current = Math.max(1, Number.parseInt(page, 10) || 1);
  const from = (current - 1) * BLOG_PAGE_SIZE;

  const result = await findPosts({ lang: language, from, to: from + BLOG_PAGE_SIZE });
  const total = result?.total ?? 0;

  return {
    posts: result?.posts ?? [],
    total,
    page: current,
    totalPages: Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE)),
    lang: language,
  };
}

/**
 * The "technical advisor" box. A listed professional (by code) is read from the
 * database, so name, trade and the profile link stay true; the link exists only
 * while the listing is live. Without a live listing the typed name is shown, no link.
 */
async function resolveAdvisor(advisor) {
  if (!advisor) return null;
  const code = advisor.professionalCode?.trim().toUpperCase();
  if (code) {
    try {
      const live = await getProfessionalDetail(code);
      if (live?.user?.name) {
        const profession = getPrimaryProfession(live);
        const area = live.serviceAreas?.[0];
        return {
          name: live.user.name,
          avatarUrl: live.user.avatarUrl ?? null,
          trade: [profession?.name, area?.locality?.name ?? area?.city?.name].filter(Boolean).join(" · "),
          href: ROUTES.marketplace.professionalProfile(
            buildProfessionalSlug({ name: live.user.name, professionalCode: code }),
          ),
        };
      }
    } catch {
      // database unreachable: fall back to the typed name below
    }
  }
  if (!advisor.name) return null;
  return { name: advisor.name, avatarUrl: null, trade: advisor.trade ?? "", href: null };
}

export async function getBlogPost(slug) {
  const post = await findPostBySlug(slug);
  if (!post) return null;

  const words = toPlainText(post.body ?? [])
    .split(/\s+/)
    .filter(Boolean).length;
  const advisor = await resolveAdvisor(post.advisor);
  return { ...post, advisor, readingMinutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)) };
}

export async function getRelatedPosts(post) {
  return (await findRelatedPosts({ language: post.language, excludeId: post._id, limit: BLOG_RELATED_COUNT })) ?? [];
}

export async function getBlogSitemapPosts() {
  return (await findSitemapPosts()) ?? [];
}

/** Same post, fetched once per request even when metadata and page both ask. */
export const loadBlogPost = cache((slug) => getBlogPost(slug));

/** An author and their posts in one language; null when no such author exists. */
export const loadBlogAuthor = cache(async (slug, lang) => (slug ? findAuthorBySlug({ slug, lang }) : null));

export async function getBlogSitemapAuthors() {
  return (await findSitemapAuthors()) ?? [];
}
