/**
 * Valid values for DashboardShell's `area` prop. Use these instead of raw
 * string literals so a typo shows up as `undefined` instead of silently
 * rendering an empty sidebar.
 */
export const AREAS = {
  MANAGE: "manage",
};

export const AREA_LABEL = {
  [AREAS.MANAGE]: "Admin",
};

export const AREA_HOME = {
  [AREAS.MANAGE]: "/dashboard/manage/overview",
};

export const AREA_PROFILE = {
  [AREAS.MANAGE]: "/dashboard/manage/profile",
};
