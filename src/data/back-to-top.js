/**
 * Back-to-top button: every value the component uses lives here, so nothing
 * is typed inside it.
 */

// The button appears once the visitor has scrolled past this many pixels.
export const BACK_TO_TOP_SHOW_AFTER_PX = 600;

// Accessible name (also the hover tooltip), by language. The language comes
// from the URL: /hi/... is Hindi, everything else English.
export const BACK_TO_TOP_LABELS = {
  en: "Back to top",
  hi: "ऊपर जाएँ",
};
export const BACK_TO_TOP_DEFAULT_LANGUAGE = "en";
export const BACK_TO_TOP_HINDI_PATH_PREFIX = "/hi";

/**
 * CSS custom property (set on <html>) holding the height of a bottom-fixed bar
 * that is currently on screen, e.g. the Call bar on a mobile profile. Floating
 * buttons add it to their own `bottom` so they sit above the bar, not behind it.
 * Set it with useFloatingBottomOffset().
 */
export const FLOATING_BOTTOM_VAR = "--floating-bottom";
