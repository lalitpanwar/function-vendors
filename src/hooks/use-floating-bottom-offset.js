"use client";

import { useEffect } from "react";

import { FLOATING_BOTTOM_VAR } from "@/data/back-to-top";

/**
 * While `active`, publishes the element's real height as the page-wide
 * `--floating-bottom` variable, so other floating buttons (back to top) sit
 * above a bottom-fixed bar instead of behind it. Measured, not hardcoded, so
 * it stays right when the bar's content or the phone's safe area changes.
 *
 * @param {React.RefObject<HTMLElement>} ref - the bottom-fixed bar
 * @param {boolean} active - true while the bar is on screen
 */
export function useFloatingBottomOffset(ref, active) {
  useEffect(() => {
    const node = ref.current;
    if (!node || !active) return;

    const root = document.documentElement;
    const publish = () => root.style.setProperty(FLOATING_BOTTOM_VAR, `${node.offsetHeight}px`);
    publish();

    const observer = new ResizeObserver(publish);
    observer.observe(node);
    return () => {
      observer.disconnect();
      root.style.removeProperty(FLOATING_BOTTOM_VAR);
    };
  }, [ref, active]);
}
