import { ExternalLink } from "lucide-react";

import { BlogCard } from "@/components/blog/BlogCard";
import { LanguageSwitch } from "@/components/blog/LanguageSwitch";
import { HeroPill, PageHero } from "@/components/marketplace/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { ShimmerImage } from "@/components/shared/ShimmerImage";
import { getBlogCopy, getBlogLanguage } from "@/data/blog";
import { ROUTES } from "@/lib/routes";
import { sanityImageUrl } from "@/lib/sanity/image";
import { authorPageSchema } from "@/lib/schema";
import { clampText } from "@/lib/seo";
import { blogAuthorSeo } from "@/lib/seo-templates";

/**
 * An author's page: the same light-lavender header band as the blog list and
 * the filter pages (breadcrumbs on top, language switch top right), holding
 * the author's photo, name, role, experience, bio and links, then every
 * article they wrote in this language. Used by /blog/authors/<slug> (English)
 * and /hi/blog/authors/<slug> (Hindi).
 */
export function AuthorProfileView({ author, lang }) {
  const language = getBlogLanguage(lang);
  const copy = getBlogCopy(lang);
  const path = ROUTES.marketplace.blogAuthor(author.slug, lang);
  const seo = blogAuthorSeo({ author, lang });
  const photo = author.image ? sanityImageUrl(author.image, { width: 256, height: 256 }) : null;

  // Offered only when the author also writes in the other language.
  const otherLanguage = lang === "hi" ? "en" : "hi";
  const otherLanguageLinks = author.languages?.includes(otherLanguage)
    ? [{ language: otherLanguage, href: ROUTES.marketplace.blogAuthor(author.slug, otherLanguage) }]
    : [];

  return (
    <div lang={language.code}>
      <JsonLd
        data={authorPageSchema({
          author,
          path,
          locale: language.locale,
          description: clampText(seo.description),
          posts: author.posts,
        })}
      />

      <PageHero
        breadcrumbs={[
          { label: copy.home, href: "/" },
          { label: copy.blog, href: ROUTES.marketplace.blogIndex(lang) },
          { label: author.name },
        ]}
        action={<LanguageSwitch links={otherLanguageLinks} />}
        icon={
          photo ? (
            <ShimmerImage
              src={photo}
              alt={author.name}
              width={80}
              height={80}
              loading="eager"
              fetchPriority="high"
              className="size-16 shrink-0 rounded-full ring-2 ring-white sm:size-20"
              imgClassName="object-cover object-top"
            />
          ) : (
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-white font-display text-2xl font-bold text-muted-foreground ring-2 ring-brand-line sm:size-20 sm:text-3xl">
              {author.name.charAt(0)}
            </span>
          )
        }
        eyebrow={copy.authorEyebrow}
        title={author.name}
        titleClassName="text-xl sm:text-2xl lg:text-2xl"
        subtitle={author.role}
        subtitleClassName="text-sm sm:text-sm"
        meta={author.experienceYears > 0 && <HeroPill>{copy.experience(author.experienceYears)}</HeroPill>}
      >
        {author.bio && <p className="max-w-3xl text-[13px] leading-relaxed text-brown sm:text-sm">{author.bio}</p>}
        {author.links?.length > 0 && (
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {author.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brown underline-offset-4 hover:text-brand hover:underline"
                >
                  {link.label}
                  <ExternalLink className="size-3.5" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </PageHero>

      <section className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6 sm:py-10">
        <h2 className="font-display text-xl font-bold text-ink">{copy.articlesBy(author.name)}</h2>
        {author.posts.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            {copy.noArticlesByAuthor}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {author.posts.map((post) => (
              <BlogCard key={post._id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
