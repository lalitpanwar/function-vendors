import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

/** Small brand-coloured "New" pill — website cards/profile and dashboard lists (see lib/is-new.js). */
export function NewBadge({ className, label = "New" }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] leading-none font-bold tracking-wide text-primary-foreground uppercase",
        className
      )}
    >
      <Sparkles className="size-2.5" />
      {label}
    </span>
  );
}
