"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";

import {
  BACK_TO_TOP_DEFAULT_LANGUAGE,
  BACK_TO_TOP_HINDI_PATH_PREFIX,
  BACK_TO_TOP_LABELS,
  BACK_TO_TOP_SHOW_AFTER_PX,
  FLOATING_BOTTOM_VAR,
} from "@/data/back-to-top";
import { cn } from "@/lib/utils";

function languageFor(pathname) {
  const hindi = pathname === BACK_TO_TOP_HINDI_PATH_PREFIX || pathname.startsWith(`${BACK_TO_TOP_HINDI_PATH_PREFIX}/`);
  return hindi ? "hi" : BACK_TO_TOP_DEFAULT_LANGUAGE;
}

/**
 * BackToTop — a round floating button, bottom-right, that appears after the
 * visitor has scrolled down and smoothly returns them to the top.
 *
 * Mounted ONCE in the root layout, so it covers the whole site (marketplace,
 * blog, login screens, dashboard). Settings and labels: data/back-to-top.js.
 * Sits above any bottom-fixed bar that publishes --floating-bottom
 * (see hooks/use-floating-bottom-offset.js). Respects reduced motion, is
 * keyboard-reachable only while visible, and is left out of print.
 */
export function BackToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const label = BACK_TO_TOP_LABELS[languageFor(pathname)];

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setVisible(window.scrollY > BACK_TO_TOP_SHOW_AFTER_PX);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  function goTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      onClick={goTop}
      aria-label={label}
      title={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      // Without a bar on screen the offset falls back to the phone's safe area.
      style={{ bottom: `calc(var(${FLOATING_BOTTOM_VAR}, env(safe-area-inset-bottom, 0px)) + 1rem)` }}
      className={cn(
        "back-to-top fixed right-4 z-30 flex size-11 items-center justify-center rounded-full border border-brand-line bg-card text-brand shadow-lg shadow-black/10 transition-all duration-200 hover:bg-brand hover:text-white focus-visible:ring-4 focus-visible:ring-brand/25 focus-visible:outline-none print:hidden sm:right-6 sm:size-12",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <ArrowUp className="size-5" />
    </button>
  );
}
