import Link from "next/link";

import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { code: "en", short: "EN", title: "English" },
  { code: "hi", short: "हि", title: "हिन्दी (Hindi)" },
];

/**
 * EN | हि switch for the blog list. Small and beside the list, not a banner.
 * Plain links (work without JavaScript); English is /blog, Hindi is /hi/blog.
 */
export function BlogLanguageTabs({ current }) {
  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex rounded-full border border-brand-line bg-card p-1 shadow-sm"
    >
      {OPTIONS.map((option) => {
        const active = option.code === current;
        return (
          <Link
            key={option.code}
            prefetch={false}
            href={ROUTES.marketplace.blogIndex(option.code)}
            aria-current={active ? "true" : undefined}
            title={option.title}
            lang={option.code}
            className={cn(
              "inline-flex min-h-9 min-w-11 items-center justify-center rounded-full px-3.5 text-sm font-semibold transition-colors",
              active
                ? "bg-brand text-white shadow-sm shadow-brand/25"
                : "text-brown hover:bg-brand-soft hover:text-brand",
            )}
          >
            {option.short}
          </Link>
        );
      })}
    </div>
  );
}
