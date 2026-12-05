/**
 * -------------------------------------
 * File: server.js (i18n)
 *
 * Purpose: read the visitor's chosen language (cookie set by
 * LanguageToggle) in Server Components and get a translator for it.
 *
 * Server-only — uses next/headers cookies().
 * -------------------------------------
 */

import { cookies } from "next/headers";
import { LANG_COOKIE, createTranslator, normalizeLang } from "./dictionaries";

export async function getLang() {
  const cookieStore = await cookies();
  return normalizeLang(cookieStore.get(LANG_COOKIE)?.value);
}

export async function getT() {
  return createTranslator(await getLang());
}
