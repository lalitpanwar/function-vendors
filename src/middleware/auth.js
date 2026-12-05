/**
 * -------------------------------------
 * File: auth.js
 * Purpose: Route classification for the proxy (which prefix is which area)
 * -------------------------------------
 */

export const MANAGE_PREFIX = "/dashboard/manage";
export const PROFESSIONAL_PREFIX = "/dashboard/professional";
export const LOGIN_PREFIX = "/login";

export function isManageRoute(pathname) {
  return pathname.startsWith(MANAGE_PREFIX);
}

export function isProfessionalRoute(pathname) {
  return pathname.startsWith(PROFESSIONAL_PREFIX);
}

export function isLoginRoute(pathname) {
  return pathname.startsWith(LOGIN_PREFIX);
}
