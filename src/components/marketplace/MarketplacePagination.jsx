import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { brandButton } from "@/components/marketplace/brand-button";
import { cn } from "@/lib/utils";

// Which page numbers to show: always first/last, current ±1, "…" for gaps.
function getPageNumbers(currentPage, totalPages) {
  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const withGaps = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) withGaps.push("gap");
    withGaps.push(sorted[i]);
  }
  return withGaps;
}

/**
 * MarketplacePagination
 *
 * URL-based pagination (?page=N) so results stay server-rendered and links
 * stay shareable — matches the profession/city filter params, which this
 * preserves via `extraParams`.
 */
export function MarketplacePagination({ basePath, currentPage, totalPages, extraParams = {} }) {
  if (totalPages <= 1) return null;

  function hrefFor(page) {
    const clamped = Math.min(Math.max(page, 1), totalPages);
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(extraParams)) {
      if (value) params.set(key, value);
    }
    if (clamped > 1) params.set("page", String(clamped));
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5">
      <Button
        asChild
        aria-disabled={currentPage <= 1}
        className={brandButton({ variant: "outline", size: "icon", className: cn(currentPage <= 1 && "pointer-events-none opacity-40") })}
      >
        <Link href={hrefFor(currentPage - 1)} aria-label="Previous page">
          <ChevronLeft className="size-4" />
        </Link>
      </Button>

      {getPageNumbers(currentPage, totalPages).map((page, index) =>
        page === "gap" ? (
          <span key={`gap-${index}`} className="px-1.5 text-sm text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={page}
            asChild
            className={brandButton({ variant: page === currentPage ? "primary" : "outline", size: "icon" })}
          >
            <Link href={hrefFor(page)}>{page}</Link>
          </Button>
        )
      )}

      <Button
        asChild
        aria-disabled={currentPage >= totalPages}
        className={brandButton({ variant: "outline", size: "icon", className: cn(currentPage >= totalPages && "pointer-events-none opacity-40") })}
      >
        <Link href={hrefFor(currentPage + 1)} aria-label="Next page">
          <ChevronRight className="size-4" />
        </Link>
      </Button>
    </nav>
  );
}
