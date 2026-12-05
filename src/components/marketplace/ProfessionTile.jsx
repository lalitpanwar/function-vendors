import { createElement } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getProfessionIcon } from "@/lib/profession-style";
import { cn } from "@/lib/utils";

/** Brand-tinted icon square for a profession — used in tiles, heroes and cards. */
export function ProfessionIcon({ slug, size = "md", className }) {
  const sizes = {
    sm: "size-9 rounded-xl [&_svg]:size-4.5",
    md: "size-12 rounded-2xl [&_svg]:size-6",
    lg: "size-14 rounded-2xl [&_svg]:size-7",
  };

  return (
    <span className={cn("flex shrink-0 items-center justify-center bg-secondary text-foreground", sizes[size], className)}>
      {createElement(getProfessionIcon(slug), { strokeWidth: 2 })}
    </span>
  );
}

/**
 * ProfessionTile
 *
 * Card linking to a profession page. `count` (optional) shows how many
 * verified pros are behind it; `subtitle` overrides the default line.
 */
export function ProfessionTile({ slug, name, href, count, subtitle }) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-4 rounded-2xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-lg hover:shadow-black/5"
    >
      <ProfessionIcon slug={slug} className="transition-colors group-hover:bg-foreground group-hover:text-background" />
      <div className="space-y-0.5">
        <p className="font-display text-base font-bold text-ink">{name}</p>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          {subtitle ?? (count != null ? `${count} verified ${count === 1 ? "pro" : "pros"}` : "View professionals")}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
        </p>
      </div>
    </Link>
  );
}
