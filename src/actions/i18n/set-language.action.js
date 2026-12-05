/**
 * ----------------------------------
 * File: set-language.action.js
 *
 * Purpose: remember the professional-side UI language (हिंदी / English)
 * chosen in LanguageToggle, in a long-lived cookie read by getLang().
 *
 * NOTE:
 * No Prisma queries here. Not auth-gated on purpose — the toggle is also on
 * the (signed-out) professional login page, and the cookie only affects
 * which strings are shown.
 * ----------------------------------
 */
"use server";

import { cookies } from "next/headers";
import { LANG_COOKIE, LANGS } from "@/lib/i18n/dictionaries";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function setLanguageAction(lang) {
  if (!LANGS.includes(lang)) return { success: false };

  const cookieStore = await cookies();
  cookieStore.set(LANG_COOKIE, lang, { path: "/", maxAge: ONE_YEAR_SECONDS, sameSite: "lax" });
  return { success: true };
}
