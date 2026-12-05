import Link from "next/link";
import { ArrowRight, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { brandButton } from "@/components/marketplace/brand-button";

/**
 * Friendly empty state for marketplace listings — always offers a way out
 * (another page to try) instead of a dead end.
 */
export function MarketplaceEmptyState({ title, description, actionLabel, actionHref }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-foreground">
        <SearchX className="size-6" />
      </span>
      <div className="space-y-1">
        <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
        {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
      </div>
      {actionHref && (
        <Button asChild className={brandButton({ variant: "outline" })}>
          <Link href={actionHref}>
            {actionLabel}
            <ArrowRight />
          </Link>
        </Button>
      )}
    </div>
  );
}
