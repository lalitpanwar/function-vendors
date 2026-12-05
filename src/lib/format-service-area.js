/**
 * -------------------------------------
 * File: format-service-area.js
 *
 * Purpose: single source of truth for turning a Professional's
 * ProfessionalServiceArea[] into a display string — used by the staff
 * professionals table and the marketplace search results/profile page.
 *
 * Client-safe — no DB access, no auth().
 * -------------------------------------
 */

/** "Ghukna, Ghaziabad" for a specific locality, "Ghaziabad (Entire City)" when no locality is pinned, "+N more" beyond the first. */
export function formatServiceArea(serviceAreas) {
  if (!serviceAreas || serviceAreas.length === 0) return "-";

  const [first, ...rest] = serviceAreas;
  const label =
    !first.coversEntireCity && first.locality?.name
      ? `${first.locality.name}, ${first.city?.name}`
      : `${first.city?.name} (Entire City)`;

  return rest.length > 0 ? `${label} +${rest.length} more` : label;
}
