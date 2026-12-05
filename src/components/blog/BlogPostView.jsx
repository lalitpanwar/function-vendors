import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AdvisorBox } from "@/components/blog/AdvisorBox";
import { AuthorBio } from "@/components/blog/AuthorBio";
import { AuthorByline } from "@/components/blog/AuthorByline";
import { BlogBody } from "@/components/blog/BlogBody";
import { BlogCard } from "@/components/blog/BlogCard";
import { LanguageSwitch } from "@/components/blog/LanguageSwitch";
import { brandButton } from "@/components/marketplace/brand-button";
import { SeoBreadcrumbs } from "@/components/marketplace/SeoBreadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ShimmerImage } from "@/components/shared/ShimmerImage";
import { getBlogCopy, getBlogLanguage } from "@/data/blog";
import { wasUpdatedAfterPublish } from "@/lib/blog-format";
import { ROUTES } from "@/lib/routes";
import { sanityImageUrl } from "@/lib/sanity/image";
import { blogPostingSchema } from "@/lib/schema";
import { clampText } from "@/lib/seo";
import { blogPostSeo } from "@/lib/seo-templates";
import { getRelatedPosts } from "@/services/blog/blog.service";

/** One article, rendered the same for /blog/<slug> (English) and /hi/blog/<slug> (Hindi). */
export async function BlogPostView({ post }) {
  const language = getBlogLanguage(post.language);
  const copy = getBlogCopy(post.language);
  const translations = post.translations ?? [];
  const related = await getRelatedPosts(post);
  const path = ROUTES.marketplace.blogPost(post.slug, post.language);
  const seo = blogPostSeo({ post });
  const profileHref = post.author?.slug ? ROUTES.marketplace.blogAuthor(post.author.slug, post.language) : null;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 pt-3 pb-12 sm:px-6 sm:pt-6">
      <JsonLd
        data={blogPostingSchema({ post, path, locale: language.locale, description: clampText(seo.description) })}
      />
      <article lang={language.code} className="space-y-6">
        <header className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {post.category?.title ? (
              <span className="inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                {post.category.title}
              </span>
            ) : (
              <span />
            )}
            {/* The only language switch: top of the article, right side, on every screen size. */}
            <LanguageSwitch
              links={translations.map((t) => ({
                language: t.language,
                href: ROUTES.marketplace.blogPost(t.slug, t.language),
              }))}
            />
          </div>

          <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">
            {post.title}
          </h1>
          {post.excerpt && <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">{post.excerpt}</p>}

          <AuthorByline
            author={post.author}
            profileHref={profileHref}
            publishedAt={post.publishedAt}
            locale={language.locale}
            updatedAt={wasUpdatedAfterPublish(post.publishedAt, post._updatedAt) ? post._updatedAt : null}
            publishedLabel={copy.published}
            updatedLabel={copy.updated}
          />
        </header>

        {post.cover?.url && (
          <ShimmerImage
            src={sanityImageUrl(post.cover.url, { width: 1200 })}
            alt={post.cover.alt || post.title}
            width={post.cover.width}
            height={post.cover.height}
            loading="eager"
            fetchPriority="high"
            className="w-full rounded-2xl"
            imgClassName="h-auto w-full object-cover"
          />
        )}

        <BlogBody value={post.body} />
      </article>

      <AdvisorBox
        advisor={post.advisor}
        eyebrow={copy.advisorEyebrow}
        whyText={copy.advisorWhy}
        profileLabel={copy.advisorProfile}
        notListedLabel={copy.advisorNotListed}
        safetyNote={copy.safetyNote}
        locale={language.locale}
      />

      <AuthorBio
        author={post.author}
        eyebrow={copy.aboutAuthor}
        experienceLabel={copy.experience}
        profileHref={profileHref}
        profileLabel={copy.viewProfile}
        locale={language.locale}
      />

      <aside
        lang={language.code}
        className="flex flex-col items-start gap-3 rounded-2xl border bg-brand-soft/60 p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="space-y-1">
          <p className="font-display text-lg font-bold text-ink">{copy.ctaTitle}</p>
          <p className="text-sm text-muted-foreground">{copy.ctaText}</p>
        </div>
        <Link href={ROUTES.marketplace.professionals} className={brandButton({ size: "md" })}>
          {copy.ctaButton}
          <ArrowRight />
        </Link>
      </aside>

      {related.length > 0 && (
        <section className="space-y-4" lang={language.code}>
          <h2 className="font-display text-xl font-bold text-ink">{copy.related}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {related.slice(0, 2).map((item) => (
              <BlogCard key={item._id} post={item} />
            ))}
          </div>
        </section>
      )}

      {/* Breadcrumb at the end, right-aligned. It still emits BreadcrumbList markup for search engines. */}
      <div lang={language.code} className="flex items-center justify-end gap-2 text-xs sm:text-sm">
        <span className="shrink-0 font-semibold text-ink">{copy.youAreHere}</span>
        <SeoBreadcrumbs
          items={[
            { label: copy.home, href: "/" },
            { label: copy.blog, href: ROUTES.marketplace.blogIndex(post.language) },
            { label: post.title },
          ]}
        />
      </div>
    </div>
  );
}
