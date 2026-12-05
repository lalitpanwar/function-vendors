"use client";

import { useEffect } from "react";

import { recordVisit } from "@/lib/visitor-prefs";

/**
 * Invisible: remembers what this visitor is looking at (city, trade,
 * profile) in their own browser cookie, so later pages can recommend the
 * right professionals. Renders nothing.
 */
export function TrackVisit({ cityId, professionId, professionalCode }) {
  useEffect(() => {
    if (cityId || professionId || professionalCode) recordVisit({ cityId, professionId, professionalCode });
  }, [cityId, professionId, professionalCode]);
  return null;
}
