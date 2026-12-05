import { getISTDayKey } from "@/lib/ist-date";

/** "12 March 2026" / "12 मार्च 2026", in the post's own locale. */
export function formatBlogDate(value, locale = "en-IN") {
  if (!value) return "";
  return new Date(value).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
}

/** "Tue, 27 Oct 2026" / "मंगल, 27 अक्टू॰ 2026": weekday and short month, for the byline. */
export function formatBlogDateWithDay(value, locale = "en-IN") {
  if (!value) return "";
  return new Date(value).toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * True only when the post was edited on a later (IST) day than it was
 * published, so "Last updated" is shown when it tells the reader something,
 * not as a copy of the publish date.
 */
export function wasUpdatedAfterPublish(publishedAt, updatedAt) {
  if (!publishedAt || !updatedAt) return false;
  return getISTDayKey(updatedAt) > getISTDayKey(publishedAt);
}
