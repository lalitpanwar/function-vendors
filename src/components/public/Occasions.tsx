"use client";

import { useState } from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const VISIBLE = 8;

/** Ticked grid of the functions a vendor serves. Extra ones stay in the HTML behind "+N और". */
export function Occasions({ items }: { items: string[] }) {
  const [open, setOpen] = useState(false);
  const more = items.length - VISIBLE;
  return (
    <div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4">
        {items.map((item, index) => (
          <li key={item} className={cn("flex items-start gap-2 text-ink", !open && index >= VISIBLE && "hidden")}>
            <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            {item}
          </li>
        ))}
      </ul>
      {more > 0 && (
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="mt-4 text-sm font-semibold text-primary hover:underline">
          {open ? "कम दिखाएँ" : `+${more} और`}
        </button>
      )}
    </div>
  );
}
