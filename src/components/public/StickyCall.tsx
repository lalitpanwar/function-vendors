"use client";

import { useEffect, useRef, useState } from "react";

import { ContactButton } from "@/components/public/ContactButtons";

/**
 * Desktop call button: sits in the page header, and once that scrolls out of view a bar with the vendor's
 * name and the same button appears under the site header. Never both at once, and the bottom corners stay
 * free for a support chat. Phones and tablets use the fixed bottom bar instead.
 */
export function StickyCall({ slug, name, detail }: { slug: string; name: string; detail: string }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const node = anchor.current;
    if (!node) return;
    // The top margin is the height of the sticky site header, which covers the button first.
    const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting), { rootMargin: "-64px 0px 0px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={anchor} className="hidden lg:block">
      <ContactButton slug={slug} kind="call" className="h-12 px-8 text-base" />
      {away && (
        <div className="fixed inset-x-0 top-16 z-30 border-b border-emerald-200 bg-emerald-50">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
            <div className="min-w-0">
              <p className="truncate font-display font-bold text-ink">{name}</p>
              <p className="truncate text-sm text-[#374151]">{detail}</p>
            </div>
            <ContactButton slug={slug} kind="call" className="h-11 shrink-0 px-8 text-base" />
          </div>
        </div>
      )}
    </div>
  );
}
