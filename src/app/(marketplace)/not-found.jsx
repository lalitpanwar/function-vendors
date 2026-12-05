import Link from "next/link";
import { ArrowRight, Home, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { brandButton } from "@/components/marketplace/brand-button";
import { ROUTES } from "@/lib/routes";

export const metadata = {
  title: "Page not found | Hathodi",
};

/** 404 for marketplace routes (unknown profession/city/locality/professional) — keeps the site header and footer. */
export default function MarketplaceNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-5 px-4 py-24 text-center sm:px-6">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-foreground">
        <SearchX className="size-7" />
      </span>
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold text-ink">Page not found</h1>
        <p className="text-muted-foreground">
          This page doesn&apos;t exist, or the professional is no longer listed. Try searching instead.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild className={brandButton()}>
          <Link href={ROUTES.marketplace.professionals}>
            Find a Professional
            <ArrowRight />
          </Link>
        </Button>
        <Button asChild className={brandButton({ variant: "outline" })}>
          <Link href={ROUTES.marketplace.home}>
            <Home />
            Go home
          </Link>
        </Button>
      </div>
    </div>
  );
}
