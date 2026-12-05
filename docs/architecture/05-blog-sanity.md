# Blog (Sanity CMS) — English + Hindi

Articles are written in **Sanity** (a hosted editor, free plan). Each article is written in **English or Hindi**, and each language has its own URLs, so Google can index both properly:

| | English | Hindi |
|---|---|---|
| List | `/blog` | `/hi/blog` |
| Article | `/blog/<slug>` | `/hi/blog/<slug>` |

The two versions of one article (same *Translation key*) link to each other with hreflang; English is `x-default`. A post lives at exactly one URL, its own language's; opening it under the other prefix redirects.

The blog is **off until a Sanity project id is set**: no `/blog` routes, no nav link, no sitemap entries. Nothing else in the site depends on it.

## How it fits together

```
 Sanity Studio (studio/, hosted free at <name>.sanity.studio)
        │  writers publish
        ▼
 Sanity dataset (public, read-only for the site)
        │  GROQ via @sanity/client (CDN), cached by Next with tag "blog"
        ▼
 repositories/blog → services/blog → app/(blog)/blog/*  and  app/(blog)/hi/blog/*
        ▲
        └── webhook POST /api/revalidate/blog  → expires the "blog" tag on publish
```

| Piece | Where |
|---|---|
| Content model (post, author, category, article body) | `studio/schemaTypes/*` |
| Settings / env switch | `src/lib/sanity/config.js` |
| Client + image URL helper | `src/lib/sanity/client.js`, `image.js` |
| GROQ queries | `src/repositories/blog/blog.repository.js` |
| Paging, translations, reading time (computed, not shown in the byline), author lookups |
| UI language + copy ("min read", "Also available in…") | `src/data/blog.js` |
| Routes | `src/app/(blog)/blog/` (English) and `src/app/(blog)/hi/blog/` (Hindi): thin pages that call the shared views. They live in their own `(blog)` route group (same header/footer via `(blog)/layout.js`) so there is no marketplace-wide loading skeleton: a missing article is a real **404** and a wrong-language URL a real **308** redirect. The list pages keep their own skeleton in a `(list)` sub-group |
| Shared views | `src/components/blog/BlogIndexView.jsx`, `BlogPostView.jsx` |
| Other components | `src/components/blog/`: `BlogCard` (thumbnail only when the post has a cover image), `BlogBody`, `AuthorByline`, `AuthorBio`, `AuthorProfileView`, `LanguageSwitch` (takes ready-made links, so posts and author pages share it), `BlogLanguageTabs` (the EN \| हि toggle on the lists) |
| Metadata (title, canonical, hreflang, Open Graph) | `src/lib/blog-metadata.js` |
| Webhook | `src/app/api/revalidate/blog/route.js` |
| SEO | `blogIndexSeo` / `blogPostSeo` / `blogAuthorSeo` in `lib/seo-templates.js`, `blogPostingSchema` / `authorPageSchema` in `lib/schema.js`, `sitemap.js` |

The Studio is deliberately a **separate project** (`studio/`, its own `package.json`, not installed with the website). The site only needs three small packages (`@sanity/client`, `@portabletext/react`, `@sanity/webhook`), so the website bundle stays light.

## One-time setup

1. **Create the project.** Sign in at [sanity.io/manage](https://www.sanity.io/manage) → *Create project* (free plan). Note the **Project ID**. Dataset: `production`, visibility **Public** (the site reads published posts without a token).
2. **Website env** (`.env`, and the host's env settings on deploy):
   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=<project id>
   NEXT_PUBLIC_SANITY_DATASET=production
   SANITY_REVALIDATE_SECRET=<any long random string>
   ```
   Restart the dev server. The Blog link appears in the header and footer.
3. **Run / deploy the Studio:**
   ```
   cd studio
   cp .env.example .env        # fill SANITY_STUDIO_PROJECT_ID
   npm install
   npm run dev                 # local editor at http://localhost:3333
   npm run deploy              # publishes it free at https://<studioHost>.sanity.studio
   ```
   The host name is `studioHost` in `studio/sanity.cli.js`.
4. **Add the webhook** (Sanity → *API* → *Webhooks* → *Create*): URL `https://<your-domain>/api/revalidate/blog`, method POST, trigger on *create / update / delete*, filter `_type == "post"`, **Secret** = `SANITY_REVALIDATE_SECRET`. Without it the site still refreshes blog data within an hour.
5. Add the live domain under *API → CORS origins* only if you later fetch from the browser (not needed today; all reads happen on the server).
6. Add the first author and category, then publish a post.

### Production Studio

The Studio is live at **https://hathodi.sanity.studio** (Sanity's own free hosting). It is **not** part of the Vercel deployment:

- `vercel.json` stays a single-app config (`regions` only). Do not add the Studio as a Vercel "service".
- **Vercel needs no `SANITY_STUDIO_*` variables.** The Studio is built on your computer from `studio/.env` and uploaded; Vercel only runs the website and needs just `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` and `SANITY_REVALIDATE_SECRET`.
- **After changing the Studio** (a new field, a schema change) deploy it again: `cd studio && npm run deploy` (signed in to the Sanity account that owns the project). Editing articles does not need a deploy.
- **Who can open it:** only members of the Sanity project. Invite people at sanity.io/manage → the project → *Members*.

### Which env file holds what

| File | Used by | Keys |
|---|---|---|
| Website `.env` | the website | `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_REVALIDATE_SECRET` |
| `studio/.env` | the Studio | `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET` (same project id, different key names) |

`NEXT_PUBLIC_*` values are baked in at build time: after changing them, rebuild the website.

### Troubleshooting the Studio

- **`sanity deploy` says "Forbidden / missing grant sanity.project.read"**: the CLI is signed in to a different Sanity account than the one that owns the project. Run `npx sanity logout`, then `npx sanity login` with the owning account, and check with `npx sanity projects list`.
- **"Unknown field found" on a document**: the data still has a field that was removed from the schema. Unset it with a small `sanity exec` script (`client.patch(id).unset([...])`), or re-add the field to the schema.
- **New schema fields don't show in the hosted Studio**: redeploy it (`npm run deploy` in `studio/`).
- **Test content** created while building: the two sample posts (ids `dummy-post-en`, `dummy-post-hi`, titles ending "(dummy)") and the posts "My Test Content" and "test". Delete them in the Studio before launch. (The author and the two categories have proper ids now; Sanity cannot rename an `_id`, so a rename means copying the document to the new id, repointing what refers to it, and deleting the old one in one transaction.)

## Writing an article

In the Studio: **Blog post**.

| Field | Notes |
|---|---|
| Language | English or हिन्दी. The page labels around the article follow this. |
| Title | Max 90 characters. |
| Slug | **English letters even for Hindi posts** (`bijli-mistri-kaise-chune`). It becomes `/blog/<slug>`. Must be unique. |
| Translation key | Give the English and Hindi versions of one article the **same key** (`electrician-cost-guide`). They then link to each other and get hreflang tags. Leave empty for a single-language article. |
| Summary | Card text and default meta description. 120–160 characters. |
| Cover image | 1200 px or wider, **alt text required**. Used for the share card too. |
| Category | One category per language version ("Electrician tips" / "इलेक्ट्रीशियन टिप्स" are two category documents). |
| Author | An Author document (see below). Without one the byline is simply left out. |
| Publish date | A future date schedules the post. **Published** shows this date; **Last updated** (Sanity's last-edit time) appears only if the post was edited on a later day (IST). |
| Article | Paragraphs, headings (H2–H4), bullets, numbered lists, quotes, links, images with captions. Only what the site can style is offered. |
| SEO tab | Optional SEO title and description; "Hide from search engines". |

Writing both languages: create the English post, then **duplicate** it, switch Language to हिन्दी, translate, change the slug, keep the same Translation key.

## What readers and Google get

- `/blog` and `/hi/blog` — cards, newest first, 12 per page, with a small **EN | हि** toggle above the list. Page text (headings, buttons, "min read") follows the list's language. `/blog?lang=hi` (old link) redirects to `/hi/blog`.
- Article — language pill at the top right (only when a translation exists); category chip; title and summary; a **byline box** on a light tint with the author's photo, name (links to the author page) and one line of dates: **Published** and, only when the post was edited on a later day than it was published, **Last updated**; the body; an "About the author" card (photo, role, experience, bio, "View full profile" and the author's own links); a call-to-action to find a professional; related posts; and at the very end a right-aligned breadcrumb labelled "You are here". The `<article>` carries `lang="hi"` or `lang="en"`; Hindi text uses the site's Mukta (Devanagari) font.
- SEO: unique title/description/canonical per URL, `article` Open Graph with the cover image, **hreflang** between each list and between translations (only when both sides exist), `BlogPosting` (with author name, role, photo, links) + `BreadcrumbList` JSON-LD, sitemap entries with language alternates. A list with no articles, and paged views (`?page=2`), are `noindex`; a Hindi-only article simply shows up on `/hi/blog`.
- Performance: images are resized by Sanity's CDN, load lazily with the shimmer placeholder (the cover loads eagerly), and the pages are cached with tag `blog`.

## Safety

- The webhook only accepts requests signed by Sanity (`@sanity/webhook`); without `SANITY_REVALIDATE_SECRET` it answers 503.
- If Sanity is down or misconfigured, blog reads return nothing and the blog shows its empty state; the rest of the site is unaffected.
- Article text comes from the editor, not visitors. Links open with `rel="noopener noreferrer nofollow"` when external, and JSON-LD is escaped.
- No secrets live in `studio/`; the dataset is public read.

## Author pages

Every author has their own page, in each language they write in:

| | English | Hindi |
|---|---|---|
| Author page | `/blog/authors/<slug>` | `/hi/blog/authors/<slug>` |

It shows the photo, name, role, years of experience, bio, profile links and **all that author's articles in that language**. The article byline (author name) and the "View full profile" link in the "About the author" card point to it.

Author fields in the Studio:

| Field | Notes |
|---|---|
| Name (English) / Name (Hindi) | Hindi optional; empty falls back to English. |
| Slug | English letters; becomes the author page address. |
| Role (English / Hindi) | Shown under the name. |
| Years of experience | Shown as "12+ years of experience". |
| Photo | Square or portrait; shown round. |
| Bio (English / Hindi) | 2–4 sentences. |
| Profile links | Label + URL (website, YouTube…); open in a new tab. |

- **Hindi and English text:** an Author has **Name, Role and Bio in English and in Hindi** (the Hindi fields are optional). Hindi pages and Hindi articles show the Hindi text; if a Hindi field is empty, the English one is shown instead.
- **Studio:** the Author needs a **Slug** (English letters, e.g. `ram-hari-sharma`). Without a slug the author is still shown on articles, just without a link.
- **SEO:** unique title/description/canonical, hreflang between the two language pages (only when the author writes in both), `ProfilePage` + `Person` JSON-LD (name, role, bio, photo, `sameAs` from the profile links), the article `BlogPosting.author` carries the page's `url`, sitemap entries. An author page with no articles in that language is `noindex`.
- **Header:** the same light-lavender band (`PageHero`) as the blog list and the filter pages: breadcrumbs on top, the language pill at the top right (only when the author also writes in the other language), then photo, name, role, experience, bio and links; the articles follow below.
- Code: `AuthorProfileView.jsx`, `app/(blog)/blog/authors/[slug]` and `app/(blog)/hi/blog/authors/[slug]`, `blogAuthorMetadata` in `lib/blog-metadata.js`, `authorPageSchema` in `lib/schema.js`.

