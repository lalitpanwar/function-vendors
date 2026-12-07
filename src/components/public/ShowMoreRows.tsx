"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * A <dl> that shows its first 5 rows, a faded 6th as a hint, and a button for the rest.
 * All rows stay in the page HTML (hidden by CSS), so search engines read all of them.
 */
export function ShowMoreRows({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="group/rows">
      <dl className={cn("divide-y", !open && "[&>div:nth-child(6)]:pointer-events-none [&>div:nth-child(6)]:opacity-35 [&>div:nth-child(n+7)]:hidden")}>{children}</dl>
      {/* Only when there is a 6th row to hide. */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="mt-2 hidden w-full items-center justify-center gap-1 border-t pt-3 text-sm font-semibold text-primary hover:underline group-has-[dl>div:nth-child(6)]/rows:flex"
      >
        {open ? "कम दिखाएँ" : "बाकी जानकारी देखें"}
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
    </div>
  );
}
