/**
 * -------------------------------------
 * File: routes.js
 *
 * Purpose: single source of truth for every route in this app. Static
 * routes are plain strings; routes that take an id/slug are functions.
 *
 * NOTE: This does not replace existing hardcoded path literals throughout
 * the codebase (that's a separate, larger migration) — it's the reference
 * new code should build from, and where sitemap.js/robots.js pull their
 * URLs from now, so those two can never drift from what a route actually is.
 * -------------------------------------
 */

export const ROUTES = {
  // Shared prefix for every authenticated area (manage + professional) —
  // used by robots.js to disallow the whole authenticated section in one entry.
  dashboardRoot: "/dashboard",

  marketplace: {
    home: "/",
    professionals: "/professionals",
    professionalProfile: (slug) => `/professionals/${slug}`,
    cities: "/cities",
    cityHub: (citySlug) => `/cities/${citySlug}`,
    professionPillar: (professionSlug) => `/${professionSlug}`,
    professionCity: (professionSlug, citySlug) => `/${professionSlug}/${citySlug}`,
    professionCityLocality: (professionSlug, citySlug, localitySlug) =>
      `/${professionSlug}/${citySlug}/${localitySlug}`,
    myContacts: "/my-contacts",
    about: "/about",
    // English lives at /blog, Hindi at /hi/blog: one crawlable URL space per language.
    blog: "/blog",
    blogHi: "/hi/blog",
    blogIndex: (lang) => (lang === "hi" ? "/hi/blog" : "/blog"),
    blogPost: (slug, lang) => `${lang === "hi" ? "/hi/blog" : "/blog"}/${slug}`,
    blogAuthor: (slug, lang) => `${lang === "hi" ? "/hi/blog" : "/blog"}/authors/${slug}`,
  },

  auth: {
    login: "/login",
    loginOffice: "/login/office",
    loginProfessional: "/login/professional",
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
    employees: "/dashboard/manage/employees",
    employeeDetail: (id) => `/dashboard/manage/employees/${id}`,
    managers: "/dashboard/manage/managers",
    professionals: "/dashboard/manage/professionals",
    professionalDetail: (id) => `/dashboard/manage/professionals/${id}`,
    verification: "/dashboard/manage/verification",
    leads: "/dashboard/manage/leads",
    reviews: "/dashboard/manage/reviews",
    activity: "/dashboard/manage/activity",
    locations: "/dashboard/manage/locations",
    professions: "/dashboard/manage/professions",
  },

  professional: {
    root: "/dashboard/professional",
    overview: "/dashboard/professional/overview",
    profile: "/dashboard/professional/profile",
    leads: "/dashboard/professional/leads",
  },
};
