# SEO

How every public page gets its title, description, canonical URL, social card and structured data. The rule: **a page never types its own SEO text.** It hands the data it already loaded to a template and gets everything back, so a new profession, city, locality or professional is covered the moment it exists.

## The three building blocks

| File | Job |
|---|---|
| `src/lib/seo-templates.js` | Writes the **title, description, keywords and noindex flag** for each page type from that page's data (`professionSeo`, `professionCitySeo`, `localitySeo`, `citySeo`, `citiesIndexSeo`, `aboutSeo`, `searchSeo`, `profileSeo`, `blogIndexSeo`, `blogPostSeo`, `blogAuthorSeo`). |
| `src/lib/seo.js` → `buildMetadata()` | Turns those facts into Next.js metadata: title (with ` \| Hathodi`), meta description (cut at a word boundary, max 160 chars), **canonical**, robots, Open Graph, Twitter, optional hreflang. One call, so the tags cannot drift apart. |
| `src/lib/schema.js` + `components/seo/JsonLd.jsx` | **schema.org JSON-LD** builders. `<JsonLd data={schemaGraph(...)} />` renders them (text is escaped, so a professional's bio can't break out of the script tag). |

A page looks like this:

```js
export async function generateMetadata({ params }) {
  const data = await getCityProfessionListing(professionSlug, citySlug);
  if (!data) return {};
  return buildMetadata({ ...professionCitySeo(data), path: ROUTES.marketplace.professionCity(professionSlug, citySlug) });
}
```

Change the wording for a whole page type in **one place** (`seo-templates.js`).

## What each page gets

| Page | Title example | Schema |
|---|---|---|
| `/` | Hathodi — Find Trusted Local Professionals | Organization, WebSite, FAQPage (`SiteJsonLd`, `HomeFaq`) |
| `/<profession>` | Verified Electricians Near You | CollectionPage + ItemList of cities, BreadcrumbList |
| `/<profession>/<city>` | Electricians in Ghaziabad — 5 Verified | CollectionPage + ItemList of professionals (each a `ProfessionalService`, with rating and price range), BreadcrumbList |
| `/<profession>/<city>/<locality>` | Electricians in Indirapuram, Ghaziabad | same as above |
| `/cities`, `/cities/<city>` | Cities We Serve… / Services in Ghaziabad… | CollectionPage + ItemList, BreadcrumbList |
| `/professionals` | Find a Professional… | CollectionPage + ItemList (plain directory only) |
| `/professionals/<slug>` | Harish Rawat — Carpenter in Ghaziabad | ProfilePage + ProfessionalService (offer catalogue, aggregate rating, approved reviews), BreadcrumbList; own share card |
| `/about` | About Hathodi — How We Verify Professionals | AboutPage, BreadcrumbList |
| `/blog`, `/blog/<slug>`, `/hi/blog`, `/hi/blog/<slug>` | see [05-blog-sanity.md](./05-blog-sanity.md) | CollectionPage / BlogPosting, BreadcrumbList; hreflang between languages |
| `/blog/authors/<slug>`, `/hi/blog/authors/<slug>` | author name and role | ProfilePage + Person (role, bio, photo, `sameAs`), list of their articles, BreadcrumbList; hreflang when the author writes in both languages |

Breadcrumb JSON-LD comes from `SeoBreadcrumbs`, which every page's hero uses, so visible breadcrumbs and markup always match.

## Titles and descriptions

- Titles stay about 60 characters. The ` | Hathodi` suffix is dropped when it would push past 62, and never added twice (`title: { absolute }`).
- Descriptions carry the facts a searcher compares: how many, where, starting price (`5 verified electricians in Ghaziabad. Prices start at ₹160…`).
- Profile descriptions use the professional's bio only when it is a real sentence (40+ characters); otherwise they are built from name, trade, city, experience, rating and price.
- The root layout has a `%s | Hathodi` title template for plain pages (login screens etc.).

## Indexing rules (`noindex`)

Pages that are thin or private stay out of search results but remain crawlable (so Google can read the tag):

- A listing with **no professionals** (profession+city, locality, city, profession pillar).
- A **locality with too few results** (`isThin`).
- **Filtered or paged** `/professionals?…` and `/blog?page=…` views (canonical points at the clean URL), and a blog list in a language that has no articles yet.
- Login, verify-email and reset pages (`(auth)/layout.js`), `/my-contacts`, the whole dashboard.
- A blog post with "Hide from search engines" ticked.

`robots.js` blocks `/dashboard/`, `/login`, `/my-contacts`, `/api/`; the sitemap lists only pages worth indexing.

## Sitemap

`src/app/sitemap.js` (regenerated hourly): home, directory, cities, about, blog indexes (one per language that has articles), author pages, every profession, city, profession+city, locality, professional profile and blog post. Blog posts that exist in both languages carry `alternates.languages` (hreflang) pairs.

## Share cards

`app/opengraph-image.jsx` (site default) and `professionals/[slug]/opengraph-image.jsx` (per professional). A blog post uses its cover image, cropped to 1200×630 by Sanity's CDN.

## Adding a new public page

1. Add a `…Seo()` function to `seo-templates.js` (title, description, `noindex` if it can be empty).
2. `generateMetadata` → `buildMetadata({ ...mySeo(data), path })`.
3. If it is a list or an article, add `<JsonLd data={schemaGraph(collectionPageNode(...))} />` using `lib/schema.js`.
4. Add it to `sitemap.js` if it should be indexed.

## Google setup (one-time, outside the code)

- Set `NEXT_PUBLIC_SITE_URL` to the live domain (canonicals, sitemap and schema all use it).
- Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and submit `/sitemap.xml` in Search Console.
- Set `NEXT_PUBLIC_GTM_ID` for Google Tag Manager.
- Check pages with Google's Rich Results Test after deploy.
