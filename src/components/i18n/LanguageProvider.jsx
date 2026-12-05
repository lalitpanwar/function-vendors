"use client";

import { createContext, useContext, useMemo } from "react";

import { createTranslator } from "@/lib/i18n/dictionaries";

const LanguageContext = createContext({ lang: "en", t: createTranslator("en") });

/**
 * Wraps the professional-facing pages (dashboard + login) with the
 * language read from the cookie on the server. Anything outside a provider
 * (the staff panel) gets English.
 */
export function LanguageProvider({ lang, children }) {
  const value = useMemo(() => ({ lang, t: createTranslator(lang) }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useT() {
  return useContext(LanguageContext).t;
}
