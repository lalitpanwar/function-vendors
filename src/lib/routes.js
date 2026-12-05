/**
 * -------------------------------------
 * File: routes.js
 *
 * Purpose: single source of truth for every route in this app. Static
 * routes are plain strings; routes that take an id/slug are functions.
 * Public vendor-directory routes are added here as those pages are built.
 * -------------------------------------
 */

export const ROUTES = {
  // Shared prefix for every authenticated area — used by robots.js to
  // disallow the whole authenticated section in one entry.
  dashboardRoot: "/dashboard",

  home: "/",

  auth: {
    login: "/login",
    loginOffice: "/login/office",
    forgotPassword: "/login/office/forgot",
    resetPassword: "/login/office/reset",
    verifyEmail: "/verify-email",
  },

  manage: {
    root: "/dashboard/manage",
    overview: "/dashboard/manage/overview",
    profile: "/dashboard/manage/profile",
    users: "/dashboard/manage/users",
    userDetail: (id) => `/dashboard/manage/users/${id}`,
    userCreate: "/dashboard/manage/users/create",
    roles: "/dashboard/manage/roles",
    vendors: "/dashboard/manage/vendors",
    vendorNew: "/dashboard/manage/vendors/new",
    activity: "/dashboard/manage/activity",
    vendorDetail: (id) => `/dashboard/manage/vendors/${id}`,
  },
};
