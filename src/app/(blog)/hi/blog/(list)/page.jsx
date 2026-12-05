import { BlogIndexView } from "@/components/blog/BlogIndexView";
import { blogIndexMetadata } from "@/lib/blog-metadata";

export async function generateMetadata({ searchParams }) {
  const { page } = await searchParams;
  return blogIndexMetadata({ lang: "hi", page });
}

export default async function HindiBlogIndexPage({ searchParams }) {
  const { page } = await searchParams;
  return <BlogIndexView lang="hi" page={page} />;
}
