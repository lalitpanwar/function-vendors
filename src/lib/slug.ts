/** ASCII slug; returns "" when the text has no latin letters/digits (e.g. Devanagari only). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function randomSuffix(length = 5): string {
  return Math.random().toString(36).slice(2, 2 + length).padEnd(length, "0");
}
