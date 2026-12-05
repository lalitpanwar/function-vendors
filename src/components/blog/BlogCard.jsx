import Link from "next/link";

import { ShimmerImage } from "@/components/shared/ShimmerImage";
import { getBlogCopy, getBlogLanguage } from "@/data/blog";
import { formatBlogDate } from "@/lib/blog-format";
import { ROUTES } from "@/lib/routes";
import { sanityImageUrl } from "@/lib/sanity/image";

/**
 * One post in the blog list. Thumbnail only when the post has a cover image. The text inside follows the post's own language
 * (`lang` attribute + matching labels), so a Hindi card reads as Hindi.
 */
export function BlogCard({ post }) {
  const language = getBlogLanguage(post.language);
  const copy = getBlogCopy(post.language);
  const cover = post.cover?.url ? sanityImageUrl(post.cover.url, { width: 640, height: 360 }) : null;

  return (
    <Link
      prefetch={false}
      href={ROUTES.marketplace.blogPost(post.slug, post.language)}
      lang={language.code}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-lg hover:shadow-black/5"
    >
      {/* A post with a cover image gets a thumbnail; one without simply shows its text, no empty box. */}
      {cover && (
        <ShimmerImage
          src={cover}
          alt={post.cover.alt || post.title}
          width={640}
          height={360}
          className="aspect-video w-full"
          imgClassName="object-cover"
        />
      )}

      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {post.category?.title && (
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-semibold text-brand">
              {post.category.title}
            </span>
          )}
          <span className="rounded-full border px-2 py-0.5 font-medium text-muted-foreground">{language.label}</span>
        </div>
        <h2 className="font-display text-lg leading-snug font-bold text-ink group-hover:underline">{post.title}</h2>
        {post.excerpt && <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>}
        <p className="mt-auto pt-2 text-xs text-muted-foreground">
          {formatBlogDate(post.publishedAt, language.locale)}
          {post.author?.name ? ` · ${copy.by} ${post.author.name}` : ""}
        </p>
      </div>
    </Link>
  );
}
