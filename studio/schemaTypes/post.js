import { defineField, defineType } from "sanity";

export const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "language",
      title: "Language",
      type: "string",
      group: "content",
      options: {
        layout: "radio",
        direction: "horizontal",
        list: [
          { title: "English", value: "en" },
          { title: "हिन्दी (Hindi)", value: "hi" },
        ],
      },
      initialValue: "en",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(90),
    }),
    defineField({
      name: "slug",
      title: "Slug (web address)",
      type: "slug",
      group: "content",
      description:
        "English letters only, even for Hindi posts, e.g. bijli-mistri-kaise-chune. It becomes the address /blog/<slug>.",
      options: { source: "title", maxLength: 80 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "translationKey",
      title: "Translation key",
      type: "string",
      group: "content",
      description:
        "Links the English and Hindi versions of one article: give both the SAME key (e.g. electrician-cost-guide). Leave empty if the article exists in one language only.",
    }),
    defineField({
      name: "excerpt",
      title: "Summary",
      type: "text",
      rows: 3,
      group: "content",
      description:
        "Shown on cards and used as the meta description unless you set one in the SEO tab. Aim for 120-160 characters.",
      validation: (rule) => rule.required().max(200).warning("Over 160 characters may be cut off in Google."),
    }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "image",
      group: "content",
      options: { hotspot: true },
      description: "Wide image, at least 1200 px across. Used on the post and when the link is shared.",
      fields: [{ name: "alt", type: "string", title: "Alt text", validation: (rule) => rule.required() }],
    }),
    defineField({ name: "category", title: "Category", type: "reference", to: [{ type: "category" }], group: "content" }),
    defineField({ name: "author", title: "Author", type: "reference", to: [{ type: "author" }], group: "content" }),
    defineField({
      name: "publishedAt",
      title: "Publish date",
      type: "datetime",
      group: "content",
      description: "A future date schedules the post: it goes live at that time.",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "body", title: "Article", type: "blockContent", group: "content" }),

    defineField({
      name: "advisor",
      title: "Technical advisor (karigar)",
      type: "object",
      group: "content",
      description:
        "Optional. The craftsperson whose know-how this article is based on. Get their OK before using their name.",
      options: { collapsible: true, collapsed: true },
      fields: [
        {
          name: "professionalCode",
          type: "string",
          title: "Hathodi professional code",
          description:
            "If they are listed on Hathodi, type their code (e.g. PRF000003). The name, trade and a link to their profile then come from the site, and the link disappears by itself if their listing goes off.",
          validation: (rule) =>
            rule.regex(/^PRF\d{6}$/i, { name: "professional code" }).error("Format: PRF followed by 6 digits, e.g. PRF000003"),
        },
        {
          name: "name",
          type: "string",
          title: "Name (only if not listed)",
          description: "Used when there is no code above, or the listing is not live. Shown without a link.",
        },
        {
          name: "trade",
          type: "string",
          title: "Trade / area (only if not listed)",
          description: "e.g. Electrician, Nandgram. Use the same language as the article.",
        },
        {
          name: "consent",
          type: "boolean",
          title: "They agreed to be named",
          initialValue: false,
          description: "Tick only after the craftsperson has said OK (WhatsApp is fine). The box stays hidden until this is ticked.",
        },
      ],
    }),

    defineField({
      name: "seoTitle",
      title: "SEO title",
      type: "string",
      group: "seo",
      description: "Optional. Defaults to the title. Keep under 60 characters.",
      validation: (rule) => rule.max(70).warning("Longer titles get cut off in Google."),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO description",
      type: "text",
      rows: 3,
      group: "seo",
      description: "Optional. Defaults to the summary. Keep under 160 characters.",
      validation: (rule) => rule.max(200).warning("Longer descriptions get cut off in Google."),
    }),
    defineField({
      name: "noindex",
      title: "Hide from search engines",
      type: "boolean",
      group: "seo",
      initialValue: false,
    }),
  ],
  orderings: [{ title: "Newest first", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", language: "language", media: "coverImage" },
    prepare: ({ title, language, media }) => ({ title, subtitle: language === "hi" ? "हिन्दी" : "English", media }),
  },
});
