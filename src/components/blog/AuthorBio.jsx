import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";

import { ShimmerImage } from "@/components/shared/ShimmerImage";
import { sanityImageUrl } from "@/lib/sanity/image";

/**
 * "Written by" card at the end of an article. Laid out like the technical
 * advisor box: a top row with photo, name and role (profile link beside it
 * from sm up, under the name on phones), then the bio at full width below.
 */
export function AuthorBio({ author, eyebrow, experienceLabel, locale, profileHref, profileLabel }) {
  if (!author?.name) return null;
  const photo = author.image ? sanityImageUrl(author.image, { width: 96, height: 96 }) : null;
  const years = author.experienceYears;

  return (
    <section aria-labelledby="about-author" lang={locale} className="space-y-3 rounded-xl border bg-card p-4">
      <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{eyebrow}</p>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {photo ? (
          <ShimmerImage
            src={photo}
            alt={author.name}
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-full"
            imgClassName="object-cover object-top"
          />
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary font-display text-lg font-bold text-muted-foreground">
            {author.name.charAt(0)}
          </span>
        )}

        <div className="min-w-0 flex-1 basis-40">
          <h2 id="about-author" className="text-sm leading-snug font-semibold break-words text-ink">
            {author.name}
          </h2>
          {author.role && <p className="text-xs leading-snug break-words text-muted-foreground">{author.role}</p>}
          {years > 0 && <p className="text-xs leading-snug text-muted-foreground">{experienceLabel(years)}</p>}
        </div>

        {profileHref && (
          <Link
            href={profileHref}
            prefetch={false}
            className="ml-15 inline-flex items-center gap-1 text-xs font-semibold text-ink hover:underline sm:ml-0 sm:shrink-0"
          >
            {profileLabel}
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>

      {author.bio && <p className="text-[13px] leading-relaxed text-muted-foreground">{author.bio}</p>}

      {author.links?.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {author.links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-ink hover:underline"
              >
                {link.label}
                <ExternalLink className="size-3.5" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
