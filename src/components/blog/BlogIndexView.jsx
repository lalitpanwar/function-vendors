import Link from "next/link";
import { notFound } from "next/navigation";
import { Newspaper } from "lucide-react";

import { BlogCard } from "@/components/blog/BlogCard";
import { BlogLanguageTabs } from "@/components/blog/BlogLanguageTabs";
import { MarketplaceEmptyState } from "@/components/marketplace/MarketplaceEmptyState";
import { PageHero } from "@/components/marketplace/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBlogCopy, getBlogLanguage } from "@/data/blog";
import { ROUTES } from "@/lib/routes";
import { BLOG_ENABLED } from "@/lib/sanity/config";
import { collectionPageNode, itemListNode, schemaGraph } from "@/lib/schema";
import { blogIndexSeo } from "@/lib/seo-templates";
import { getBlogIndex } from "@/services/blog/blog.service";

function pageHref(lang, page) {
  const base = ROUTES.marketplace.blogIndex(lang);
  return page > 1 ? `${base}?page=${page}` : base;
}

/** The blog list for one language: used by both /blog (English) and /hi/blog (Hindi). */
export async function BlogIndexView({ lang, page }) {
  if (!BLOG_ENABLED) notFound();

  const copy = getBlogCopy(lang);
  const language = getBlogLanguage(lang);
  const { posts, page: current, totalPages } = await getBlogIndex({ lang, page });
  const seo = blogIndexSeo({ lang });

  return (
    <div lang={language.code}>
      {current === 1 && posts.length > 0 && (
        <JsonLd
          data={schemaGraph(
            collectionPageNode({
              path: ROUTES.marketplace.blogIndex(lang),
              name: copy.indexTitle,
              description: seo.description,
              inLanguage: language.locale,
              items: itemListNode(
                posts.map((post) => ({
                  name: post.title,
                  path: ROUTES.marketplace.blogPost(post.slug, post.language),
                })),
              ),
            }),
          )}
        />
      )}
      <PageHero
        breadcrumbs={[{ label: copy.home, href: "/" }, { label: copy.blog }]}
        icon={<Newspaper className="hidden size-6 sm:block" />}
        eyebrow={copy.indexEyebrow}
        title={copy.indexTitle}
        subtitle={copy.indexSubtitle}
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex justify-end">
          <BlogLanguageTabs current={lang} />
        </div>

        {posts.length === 0 ? (
          <MarketplaceEmptyState
            title={copy.emptyTitle}
            description={copy.emptyText}
            actionLabel={copy.ctaButton}
            actionHref={ROUTES.marketplace.professionals}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogCard key={post._id} post={post} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label="Pages" className="flex items-center justify-between gap-3 text-sm">
            {current > 1 ? (
              <Link
                prefetch={false}
                href={pageHref(lang, current - 1)}
                className="font-semibold text-brand hover:underline"
              >
                {copy.newer}
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted-foreground">{copy.pageOf(current, totalPages)}</span>
            {current < totalPages ? (
              <Link
                prefetch={false}
                href={pageHref(lang, current + 1)}
                className="font-semibold text-brand hover:underline"
              >
                {copy.older}
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
