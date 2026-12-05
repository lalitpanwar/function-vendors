import { toJsonLd } from "@/lib/json-ld";

/**
 * Renders structured data as <script type="application/ld+json">. Build `data`
 * with the helpers in lib/schema.js; text is escaped by toJsonLd, so
 * user-written content can't break out of the tag.
 */
export function JsonLd({ data }) {
  if (!data) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(data) }} />;
}
