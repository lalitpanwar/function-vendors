/**
 * Valid values for DashboardShell's `area` prop. Use these instead of raw
 * string literals so a typo shows up as `undefined` (or your editor's
 * autocomplete catches it) instead of silently rendering an empty sidebar.
 */
export const AREAS = {
  MANAGE: "manage",
  PROFESSIONAL: "professional",
};

export const AREA_LABEL = {
  [AREAS.MANAGE]: "Admin",
  [AREAS.PROFESSIONAL]: "Professional",
};

export const AREA_HOME = {
  [AREAS.MANAGE]: "/dashboard/manage/overview",
  [AREAS.PROFESSIONAL]: "/dashboard/professional/overview",
};

export const AREA_PROFILE = {
  [AREAS.MANAGE]: "/dashboard/manage/profile",
  [AREAS.PROFESSIONAL]: "/dashboard/professional/profile",
};
