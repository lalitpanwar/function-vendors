/**
 * ----------------------------------
 * File: customer-logout.action.js
 *
 * Purpose: sign a customer out from the marketplace without navigating them
 * anywhere — they should stay on whatever page they were browsing; the
 * caller (SiteHeader) just refreshes the page after this to reflect the
 * now-destroyed session.
 * ----------------------------------
 */
"use server";

import { signOut } from "@/auth";

export async function customerLogoutAction() {
  await signOut({ redirect: false });
}
