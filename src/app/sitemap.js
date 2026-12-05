import { isIndexingEnabled } from "@/lib/indexing.mjs";
import { SITE_URL } from "@/lib/site-url";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { ROUTES } from "@/lib/routes";
import { BLOG_ENABLED } from "@/lib/sanity/config";
import { getBlogLanguage } from "@/data/blog";
import { getBlogSitemapAuthors, getBlogSitemapPosts } from "@/services/blog/blog.service";
import { getMarketplaceSitemapData } from "@/services/marketplace/get-marketplace-sitemap-data.service";

// Without this the sitemap is built once at `next build` and never changes —
// newly verified professionals and new city/profession combos would never be
// submitted. Regenerate at most hourly instead.
export const revalidate = 3600;

export default async function sitemap() {
  // Nothing is offered to search engines until the site is launched.
  if (!isIndexingEnabled()) return [];

  const data = await getMarketplaceSitemapData();
  const blogPosts = BLOG_ENABLED ? await getBlogSitemapPosts() : [];
  const blogAuthors = BLOG_ENABLED ? await getBlogSitemapAuthors() : [];
  const listingsUpdated = data.latestUpdate ?? undefined;

  const staticEntries = [
    {
      url: `${SITE_URL}${ROUTES.marketplace.home}`,
      lastModified: listingsUpdated,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}${ROUTES.marketplace.professionals}`,
      lastModified: listingsUpdated,
      changeFrequency: "daily",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}${ROUTES.marketplace.cities}`,
      lastModified: listingsUpdated,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    { url: `${SITE_URL}${ROUTES.marketplace.about}`, changeFrequency: "monthly", priority: 0.3 },
  ];

  // Blog: each language has its own list and article URLs. Anything that exists
  // in both languages points at its twin (hreflang), English being x-default.
  const postsByKey = new Map();
  for (const post of blogPosts) {
    if (!post.translationKey) continue;
    postsByKey.set(post.translationKey, [...(postsByKey.get(post.translationKey) ?? []), post]);
  }
  const blogEntries = blogPosts.map((post) => {
    const siblings = post.translationKey ? postsByKey.get(post.translationKey) : null;
    const english = siblings?.find((p) => p.language === "en");
    return {
      url: `${SITE_URL}${ROUTES.marketplace.blogPost(post.slug, post.language)}`,
      lastModified: post._updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
      ...(siblings?.length > 1 && {
        alternates: {
          languages: {
            ...Object.fromEntries(
              siblings.map((p) => [
                getBlogLanguage(p.language).locale,
                `${SITE_URL}${ROUTES.marketplace.blogPost(p.slug, p.language)}`,
              ]),
            ),
            ...(english && { "x-default": `${SITE_URL}${ROUTES.marketplace.blogPost(english.slug, "en")}` }),
          },
        },
      }),
    };
  });

  const blogLists = ["en", "hi"].filter((lang) => blogPosts.some((p) => p.language === lang));
  for (const lang of blogLists) {
    staticEntries.push({
      url: `${SITE_URL}${ROUTES.marketplace.blogIndex(lang)}`,
      lastModified: blogPosts.find((p) => p.language === lang)?._updatedAt,
      changeFrequency: "weekly",
      priority: 0.6,
      ...(blogLists.length === 2 && {
        alternates: {
          languages: {
            [getBlogLanguage("en").locale]: `${SITE_URL}${ROUTES.marketplace.blogIndex("en")}`,
            [getBlogLanguage("hi").locale]: `${SITE_URL}${ROUTES.marketplace.blogIndex("hi")}`,
            "x-default": `${SITE_URL}${ROUTES.marketplace.blogIndex("en")}`,
          },
        },
      }),
    });
  }

  // Author pages: one per language the author writes in, linked to each other when they write in both.
  const authorEntries = blogAuthors.flatMap((author) =>
    author.languages.map((lang) => ({
      url: `${SITE_URL}${ROUTES.marketplace.blogAuthor(author.slug, lang)}`,
      lastModified: author._updatedAt,
      changeFrequency: "monthly",
      priority: 0.4,
      ...(author.languages.length > 1 && {
        alternates: {
          languages: {
            ...Object.fromEntries(
              author.languages.map((l) => [
                getBlogLanguage(l).locale,
                `${SITE_URL}${ROUTES.marketplace.blogAuthor(author.slug, l)}`,
              ]),
            ),
            "x-default": `${SITE_URL}${ROUTES.marketplace.blogAuthor(author.slug, "en")}`,
          },
        },
      }),
    })),
  );

  const professionEntries = data.professionSlugs.map((slug) => ({
    url: `${SITE_URL}${ROUTES.marketplace.professionPillar(slug)}`,
    lastModified: listingsUpdated,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const cityEntries = data.citySlugs.map((slug) => ({
    url: `${SITE_URL}${ROUTES.marketplace.cityHub(slug)}`,
    lastModified: listingsUpdated,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const professionCityEntries = data.professionCityCombos.map(({ professionSlug, citySlug }) => ({
    url: `${SITE_URL}${ROUTES.marketplace.professionCity(professionSlug, citySlug)}`,
    lastModified: listingsUpdated,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const localityEntries = data.professionCityLocalityCombos.map(({ professionSlug, citySlug, localitySlug }) => ({
    url: `${SITE_URL}${ROUTES.marketplace.professionCityLocality(professionSlug, citySlug, localitySlug)}`,
    lastModified: listingsUpdated,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const professionalEntries = data.professionalProfiles.map(({ name, professionalCode, updatedAt }) => ({
    url: `${SITE_URL}${ROUTES.marketplace.professionalProfile(buildProfessionalSlug({ name, professionalCode }))}`,
    lastModified: updatedAt,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  return [
    ...staticEntries,
    ...blogEntries,
    ...authorEntries,
    ...professionEntries,
    ...cityEntries,
    ...professionCityEntries,
    ...localityEntries,
    ...professionalEntries,
  ];
}
