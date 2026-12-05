/**
 * -------------------------------------------------------------
 * File: proxy.js
 *
 * NOTE: Next.js 16 renamed `middleware.js` to `proxy.js` — this file,
 * not middleware.js, is what Next.js actually runs. It now defaults
 * to the Node.js runtime (not Edge).
 *
 * Purpose:
 * - Gate /dashboard/manage/* and /dashboard/professional/* to their
 *   matching role, and keep already-logged-in users off the login pages.
 *   Customers don't have a gated dashboard prefix — they authenticate via
 *   an in-marketplace dialog (see CustomerAuthDialog) and /my-contacts
 *   guards itself inline.
 * - Interim anti-scraping for the public marketplace pages (see
 *   src/middleware/anti-scraping.js) — blocks known scraper User-Agents and
 *   rate-limits everyone else, while never touching real search-engine/
 *   link-preview bots. Temporary until the real SMS gateway is live and the
 *   phone-reveal OTP+credit gate becomes the strong barrier.
 * -------------------------------------------------------------
 */

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { isLoginRoute, isManageRoute, isProfessionalRoute } from "@/middleware/auth";
import { isCustomer, isProfessional, isStaff } from "@/middleware/role";
import { getHomeForRoles, redirectTo } from "@/middleware/redirect";
import { getClientIp, isAllowedBot, isBlockedScraper, isRateLimited, isRscRequest } from "@/middleware/anti-scraping";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const roles = session?.user?.roles ?? [];

  // Anti-scraping — runs before everything else, on every matched request
  // except staff/professional dashboards (internal, not scraping-exposed).
  if (!pathname.startsWith("/dashboard")) {
    const userAgent = req.headers.get("user-agent") || "";
    if (!isAllowedBot(userAgent)) {
      if (isBlockedScraper(userAgent)) {
        return new NextResponse("Forbidden", { status: 403 });
      }
      if (isRateLimited(getClientIp(req), { rsc: isRscRequest(req) })) {
        return new NextResponse("Too many requests", { status: 429 });
      }
    }
  }

  //Already logged in with a usable role — keep them off the login screens.
  //(A session with no recognized role — e.g. stale/pre-role-embedding cookie —
  //is treated as not really logged in here, so it can still reach the login form.)
  if (isLoginRoute(pathname) && session && (isStaff(roles) || isProfessional(roles) || isCustomer(roles))) {
    return redirectTo(req, getHomeForRoles(roles));
  }

  const needsManageAccess = isManageRoute(pathname);
  const needsProfessionalAccess = isProfessionalRoute(pathname);

  if (!needsManageAccess && !needsProfessionalAccess) {
    return;
  }

  //Not logged in at all
  if (!session) {
    const loginPath = needsManageAccess ? "/login/office" : "/login/professional";
    return redirectTo(req, loginPath, { withCallbackUrl: true });
  }

  //Logged in, but wrong area for their role
  if (needsManageAccess && !isStaff(roles)) {
    return redirectTo(req, getHomeForRoles(roles));
  }

  if (needsProfessionalAccess && !isProfessional(roles)) {
    return redirectTo(req, getHomeForRoles(roles));
  }
});

export const config = {
  matcher: [
    // Everything except Next.js internals, API routes and static image
    // files — this needs to cover the marketplace pages too (for
    // anti-scraping), not just /dashboard and /login as before. Images in
    // /public must stay out: next/image's optimizer fetches them internally
    // with no browser User-Agent, which anti-scraping would block.
    "/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico)$).*)",
  ],
};
