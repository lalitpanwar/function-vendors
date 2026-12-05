/**
 * -------------------------------------
 * File: professional-profile-steps.js
 *
 * Purpose: the self-service profile sections a professional fills in, and
 * whether each is complete — one source for the Overview checklist and the
 * My Profile page's per-section edit buttons (`?edit=<key>` deep links).
 *
 * Client-safe — no DB access, no auth().
 * -------------------------------------
 */

export const PROFILE_STEP_KEYS = ["profile", "address", "professions", "areas"];

/** @returns {{ key: string, complete: boolean }[]} in fill-in order */
export function getProfileSteps(professional) {
  return [
    { key: "profile", complete: !!professional.user?.name },
    { key: "address", complete: !!professional.address },
    { key: "professions", complete: professional.professions.length > 0 },
    { key: "areas", complete: professional.serviceAreas.length > 0 },
  ];
}
