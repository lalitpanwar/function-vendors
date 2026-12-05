/**
 * -------------------------------------
 * File: otp-delivery.js
 *
 * Purpose: the one rule for whether a one-time code may be shown on screen.
 *
 * There is no SMS gateway yet, so during development the code is shown in the
 * login form. That is only safe on a private machine: on a live site anyone
 * could ask for any number's code and read it, i.e. sign in as that customer
 * or professional. So:
 *
 *   - local development                        -> allowed
 *   - production, ALLOW_ONSCREEN_OTP=true AND the site is still hidden
 *     (SITE_INDEXING=false or a temporary URL)   -> allowed (private testing)
 *   - production on a public domain              -> NEVER, whatever the setting
 *
 * When it is not allowed, no code is created: customer and professional
 * phone login are unavailable until a real SMS (or other delivery) is added.
 *
 * Server-only.
 * -------------------------------------
 */

import { isIndexingEnabled } from "@/lib/indexing.mjs";

export function canShowOtpOnScreen(env = process.env) {
  if (env.NODE_ENV !== "production") return true;
  return env.ALLOW_ONSCREEN_OTP === "true" && !isIndexingEnabled(env);
}
