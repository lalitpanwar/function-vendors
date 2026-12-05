"use client";

import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * LoadingState
 *
 * @param {"spinner"|"skeleton"} [variant="spinner"]
 * @param {string} [label="Loading..."] - Only used by the spinner variant.
 * @param {number} [rows=4] - Only used by the skeleton variant.
 * @param {string} [className]
 */
export default function LoadingState({ variant = "spinner", label = "Loading…", rows = 4, className, ...props }) {
  if (variant === "skeleton") {
    return (
      <div className={cn("space-y-3", className)} role="status" aria-label={label} {...props}>
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={label}
      className={cn("flex flex-col items-center justify-center gap-2 py-16 text-center", className)}
      {...props}
    >
      <Loader2 className="size-5 animate-spin text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}


