import { ROUTES } from "@/lib/routes";
/**
 * ------------------------------------------------
 * Auth Configuration
 * File: auth.config.js
 * Purpose: Base configuration for Auth.js
 *
 * RESPONSIBILITIES:
 * - Configure session strategy
 * - Register providers
 * - Register callbacks
 * - Define cutom auth pages
 *
 * NOTE:
 * No business logic should be written here.
 *
 * ------------------------------------------------
 */

import { callbacks } from "./callbacks";
import { providers } from "./providers";

export const authConfig = {
  // Build sign-in/sign-out redirects from the request's own host instead of a
  // fixed AUTH_URL — so the app works at localhost, on a phone via the LAN IP,
  // and on the real domain alike. (Leave AUTH_URL unset unless a proxy in
  // front of the app rewrites the Host header.)
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  providers,
  callbacks,
  pages: {
    signIn: ROUTES.auth.login,
  },
};
