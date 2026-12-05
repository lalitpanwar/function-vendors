import { notFound } from "next/navigation";

import { AuthorProfileView } from "@/components/blog/AuthorProfileView";
import { blogAuthorMetadata } from "@/lib/blog-metadata";
import { BLOG_ENABLED } from "@/lib/sanity/config";
import { loadBlogAuthor } from "@/services/blog/blog.service";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return blogAuthorMetadata({ author: BLOG_ENABLED ? await loadBlogAuthor(slug, "en") : null, lang: "en" });
}

export default async function AuthorPage({ params }) {
  if (!BLOG_ENABLED) notFound();

  const { slug } = await params;
  const author = await loadBlogAuthor(slug, "en");
  if (!author) notFound();

  return <AuthorProfileView author={author} lang="en" />;
}
