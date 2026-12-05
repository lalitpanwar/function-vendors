import { defineField, defineType } from "sanity";

/** Shown as the byline on every article and in the "About the author" card at the end. */
export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name (English)",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "nameHi",
      title: "Name (Hindi / हिन्दी)",
      type: "string",
      description:
        "Shown on Hindi pages. Leave empty to show the English name.",
    }),
    defineField({
      name: "slug",
      title: "Slug (web address)",
      type: "slug",
      description:
        "English letters only, e.g. ram-hari-sharma. The author page becomes /blog/authors/<slug>.",
      options: { source: "name", maxLength: 60 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      title: "Role (English)",
      type: "string",
      description:
        "e.g. Senior Vedic Astrologer, Vastu Expert. Shown under the name.",
    }),
    defineField({
      name: "roleHi",
      title: "Role (Hindi / हिन्दी)",
      type: "string",
      description:
        "Shown on Hindi pages. Leave empty to show the English role.",
    }),
    defineField({
      name: "experienceYears",
      title: "Years of experience",
      type: "number",
      description: "Shown as a badge, e.g. 45 → “45+ years of experience”.",
      validation: (rule) => rule.integer().min(0).max(100),
    }),
    defineField({
      name: "image",
      title: "Photo",
      type: "image",
      options: { hotspot: true },
      description: "Square or portrait photo. Shown round.",
      fields: [
        {
          name: "alt",
          type: "string",
          title: "Alt text",
          initialValue: "Author photo",
        },
      ],
    }),
    defineField({
      name: "bio",
      title: "Bio (English)",
      type: "text",
      rows: 4,
      description:
        "2–4 sentences. Shown at the end of every article by this author.",
    }),
    defineField({
      name: "bioHi",
      title: "Bio (Hindi / हिन्दी)",
      type: "text",
      rows: 4,
      description:
        "Shown on Hindi pages and at the end of Hindi articles. Leave empty to show the English bio.",
    }),
    defineField({
      name: "links",
      title: "Profile links",
      type: "array",
      description: "Website, social or other profiles. Shown under the bio.",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "label",
              type: "string",
              title: "Label",
              validation: (rule) => rule.required(),
            },
            {
              name: "href",
              type: "url",
              title: "URL",
              validation: (rule) =>
                rule.uri({ scheme: ["http", "https"] }).required(),
            },
          ],
          preview: { select: { title: "label", subtitle: "href" } },
        },
      ],
    }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "image" } },
});
