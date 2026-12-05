import { BlogIndexView } from "@/components/blog/BlogIndexView";
import { blogIndexMetadata } from "@/lib/blog-metadata";

export async function generateMetadata({ searchParams }) {
  const { page } = await searchParams;
  return blogIndexMetadata({ lang: "en", page });
}

export default async function BlogIndexPage({ searchParams }) {
  const { page } = await searchParams;
  // (The old "?lang=hi" links are redirected to /hi/blog in next.config.mjs.)
  return <BlogIndexView lang="en" page={page} />;
}
