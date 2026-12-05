import Link from "next/link";
import { Hammer } from "lucide-react";

import { cn } from "@/lib/utils";

/** Hathodi wordmark: brand hammer tile + name, with the Devanagari name underneath. */
export function BrandLogo({ inverted = false, className }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Hathodi home">
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-xl",
          inverted ? "bg-white text-logo" : "bg-logo text-white"
        )}
      >
        <Hammer className="size-4.5 -rotate-12" strokeWidth={2.4} />
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-lg font-extrabold tracking-tight", inverted ? "text-white" : "text-ink")}>
          Hathodi
        </span>
        {/* Phone's own Devanagari font — this tiny label is on every page, and
            pulling Mukta (~70KB) just for it isn't worth it. */}
        <span
          className={cn(
            "font-[Nirmala_UI,'Noto_Sans_Devanagari',Mangal,sans-serif] text-[11px] font-medium",
            inverted ? "text-white/60" : "text-muted-foreground"
          )}
        >
          हथौड़ी
        </span>
      </span>
    </Link>
  );
}
