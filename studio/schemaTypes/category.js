import { defineField, defineType } from "sanity";

/** One category per language version: "Electrician tips" and "इलेक्ट्रीशियन टिप्स" are two documents. */
export const category = defineType({
  name: "category",
  title: "Category",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description: "English letters only, e.g. electrician-tips",
      options: { source: "title", maxLength: 60 },
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: "title" } },
});
