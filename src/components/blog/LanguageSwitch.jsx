import Link from "next/link";
import { Languages } from "lucide-react";

import { getBlogLanguage, SWITCH_TO_LABEL } from "@/data/blog";

/**
 * Pill that takes the reader to the same page in the other language.
 * `links` = [{ language, href }] — one entry per other language that exists
 * (an article's translation, an author's page in the other language).
 * Renders nothing when there is none. Compact, so it fits a top row on phones.
 */
export function LanguageSwitch({ links }) {
  if (!links?.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {links.map((link) => (
        <Link
          key={link.href}
          prefetch={false}
          href={link.href}
          hrefLang={getBlogLanguage(link.language).locale}
          lang={link.language}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-brand bg-card px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
        >
          <Languages className="size-4" />
          {SWITCH_TO_LABEL[link.language]}
        </Link>
      ))}
    </div>
  );
}
