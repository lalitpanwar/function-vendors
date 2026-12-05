"use client";

import { useEffect } from "react";

/**
 * MarketplaceThemeScope
 *
 * SiteShell's wrapper already carries `.theme-marketplace`, but Radix
 * portals (CustomerAuthDialog, the contact dialog, account dropdown, mobile
 * menu sheet) render into <body>, outside that wrapper — so they'd fall back
 * to the dashboard palette. Mirroring the class onto <body> while a
 * marketplace page is mounted keeps them on-brand; removed again on unmount
 * so client-side navigation into a dashboard drops it.
 */
export default function MarketplaceThemeScope() {
  useEffect(() => {
    document.body.classList.add("theme-marketplace");
    return () => document.body.classList.remove("theme-marketplace");
  }, []);

  return null;
}
