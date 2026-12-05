"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Long text in paragraphs. When it is long, only the first lines show until "पूरा पढ़ें" is tapped.
 * The whole text is always in the page HTML (CSS clamp only), so search engines read all of it.
 */
export function ReadMore({ text, threshold = 700 }: { text: string; threshold?: number }) {
  const [open, setOpen] = useState(false);
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const long = text.length > threshold;

  return (
    <div>
      <div className={cn("relative space-y-4 text-[17px] leading-8 text-[#374151]", long && !open && "max-h-60 overflow-hidden")}>
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
        {long && !open && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />}
      </div>
      {long && (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-3 text-sm font-semibold text-primary hover:underline">
          {open ? "कम दिखाएँ" : "पूरा पढ़ें"}
        </button>
      )}
    </div>
  );
}
