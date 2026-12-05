import Link from "next/link";

import { ShimmerImage } from "@/components/shared/ShimmerImage";
import { formatBlogDateWithDay } from "@/lib/blog-format";
import { sanityImageUrl } from "@/lib/sanity/image";

/**
 * Byline under the article title, no box: round photo, the name, and one
 * line with the published and last-updated dates, closed off by a divider underneath. The dates sit side by side
 * on wider screens and stack on phones.
 */
export function AuthorByline({ author, profileHref, publishedAt, updatedAt, locale, publishedLabel, updatedLabel }) {
  const photo = author?.image ? sanityImageUrl(author.image, { width: 96, height: 96 }) : null;

  return (
    <div className="flex items-center gap-3 border-b pb-4">
      {author?.name && (
        <span className="relative shrink-0">
          {photo ? (
            <ShimmerImage
              src={photo}
              alt={author.name}
              width={48}
              height={48}
              className="size-12 rounded-full ring-2 ring-brand-line"
              imgClassName="object-cover"
            />
          ) : (
            <span className="flex size-12 items-center justify-center rounded-full bg-card font-display font-bold text-brand ring-2 ring-brand-line">
              {author.name.charAt(0)}
            </span>
          )}
        </span>
      )}

      <div className="min-w-0 space-y-0.5">
        {author?.name && (
          <p className="font-semibold text-ink">
            {profileHref ? (
              <Link href={profileHref} prefetch={false} className="hover:text-brand hover:underline">
                {author.name}
              </Link>
            ) : (
              author.name
            )}
          </p>
        )}
        <p className="flex flex-col gap-0.5 text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-3 sm:text-[13px]">
          <span>
            {publishedLabel}: <time dateTime={publishedAt}>{formatBlogDateWithDay(publishedAt, locale)}</time>
          </span>
          {updatedAt && (
            <span className="sm:before:mr-3 sm:before:content-['·']">
              {updatedLabel}: <time dateTime={updatedAt}>{formatBlogDateWithDay(updatedAt, locale)}</time>
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
