import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Read-only 1–5 star display. Fractions round to the nearest half: a half
 * star is a full star clipped to 50% width over an empty one.
 */
export function StarRating({ value = 0, className, starClassName = "size-4" }) {
  const rounded = Math.round(value * 2) / 2;

  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} out of 5 stars`} role="img">
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = rounded >= star ? 1 : rounded >= star - 0.5 ? 0.5 : 0;
        return (
          <span key={star} className="relative inline-flex">
            <Star className={cn(starClassName, "text-amber-400/40")} />
            {fill > 0 && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: fill === 1 ? "100%" : "50%" }}>
                <Star className={cn(starClassName, "fill-amber-400 text-amber-400")} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
