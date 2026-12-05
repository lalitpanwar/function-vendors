import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProfessionIcon } from "@/components/marketplace/ProfessionTile";
import { getProfessionImage } from "@/lib/profession-style";
import { cn } from "@/lib/utils";

/**
 * ServiceCategoryCard
 *
 * Photo card for the homepage "What kind of service do you need?" grid —
 * image on top (icon tile when the profession has no photo), name, and how
 * many verified pros offer it.
 */
export function ServiceCategoryCard({ slug, name, href, count }) {
  const image = getProfessionImage(slug);

  return (
    <Link
      href={href}
      prefetch={false}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-lg hover:shadow-black/5"
    >
      <div className={cn("relative aspect-[3/2] overflow-hidden", image ? "img-placeholder" : "bg-secondary")}>
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            sizes="(min-width: 1024px) 280px, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ProfessionIcon slug={slug} size="lg" />
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 p-4">
        <div className="min-w-0">
          <p className="truncate font-display font-bold text-ink">{name}</p>
          <p className="text-sm text-muted-foreground">
            {count > 0 ? `${count} verified ${count === 1 ? "pro" : "pros"}` : "Coming soon"}
          </p>
        </div>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
          <ArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}
