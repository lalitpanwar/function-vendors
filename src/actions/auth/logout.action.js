/**
 * ----------------------------------
 * File: logout.action.js
 *
 * Purpose: sign the current user out
 * ----------------------------------
 */
"use server";

import { signOut } from "@/auth";
import { ROUTES } from "@/lib/routes";

export async function logoutAction() {
  await signOut({ redirectTo: ROUTES.auth.login });
}
