/**
 * -------------------------------------
 * File: dictionaries.js
 *
 * Purpose: the few UI strings shared dashboard components look up through
 * useT(). The admin panel is English-only today; this file is where a Hindi
 * dictionary would go if the panel ever needs one (add the code to LANGS and
 * a matching entry under `dictionaries`).
 *
 * Client-safe — plain data + a pure translator, no DB/cookies here.
 * Server code reads the language via src/lib/i18n/server.js; client code via
 * useT() from src/components/i18n/LanguageProvider.jsx.
 * -------------------------------------
 */

export const LANG_COOKIE = "fv_lang";
export const LANGS = ["en"];
export const DEFAULT_LANG = "en";

export const dictionaries = {
  en: {
    "lang.label": "Language",
    "nav.dashboard": "Dashboard",
    "header.myProfile": "My Profile",
    "header.logout": "Log out",
    "form.changePhoto": "Change photo",
  },
};

export function normalizeLang(value) {
  return LANGS.includes(value) ? value : DEFAULT_LANG;
}

/**
 * Translator for one language. Falls back to English, then to the key
 * itself, so a missing Hindi string never renders blank. `{name}` style
 * placeholders are filled from `vars`.
 */
export function createTranslator(lang) {
  const dictionary = dictionaries[lang] ?? dictionaries.en;
  return function t(key, vars) {
    const template = dictionary[key] ?? dictionaries.en[key] ?? key;
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (match, name) => (vars[name] != null ? String(vars[name]) : match));
  };
}
