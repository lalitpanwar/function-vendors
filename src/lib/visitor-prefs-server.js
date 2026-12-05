/**
 * -------------------------------------
 * File: visitor-prefs-server.js
 *
 * Purpose: read the visitor's recent-activity cookie on the server (see
 * lib/visitor-prefs.js), for personalised sections like "Recommended for
 * you" and "Recently viewed".
 *
 * Server-only (next/headers).
 * -------------------------------------
 */

import { cookies } from "next/headers";
import { PREFS_COOKIE, parsePrefs } from "@/lib/visitor-prefs";

export async function getVisitorPrefs() {
  const store = await cookies();
  return parsePrefs(store.get(PREFS_COOKIE)?.value);
}
