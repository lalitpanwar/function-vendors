/**
 * -------------------------------------
 * File: json-ld.js
 *
 * Purpose: serialise structured data for a <script type="application/ld+json">
 * tag. Plain JSON.stringify leaves "<" as-is, so user-written text (a
 * professional's bio/name) containing "</script><script>…" would break out
 * of the tag and run as HTML/JS. Escaping "<" keeps the JSON identical for search engines but inert in the page.
 *
 * Client-safe — pure function.
 * -------------------------------------
 */

export function toJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
