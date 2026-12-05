/**
 * -------------------------------------
 * File: redirect.js
 * Purpose: Build proxy redirect responses
 * -------------------------------------
 */

import { NextResponse } from "next/server";
import { isStaff, isProfessional, isCustomer } from "./role";

//Redirect to `pathname`. With withCallbackUrl, remembers the page the user was trying to reach.
export function redirectTo(request, pathname, { withCallbackUrl = false } = {}) {
  const url = request.nextUrl.clone();
  const originalPath = url.pathname;

  url.pathname = pathname;
  url.search = withCallbackUrl
    ? `?callbackUrl=${encodeURIComponent(originalPath)}`
    : "";

  return NextResponse.redirect(url);
}

//Where a logged-in user belongs, based on their roles.
export function getHomeForRoles(roles = []) {
  if (isStaff(roles)) return "/dashboard/manage/overview";
  if (isProfessional(roles)) return "/dashboard/professional/overview";
  if (isCustomer(roles)) return "/my-contacts";
  return "/";
}
