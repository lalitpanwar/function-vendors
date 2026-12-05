import { notFound, permanentRedirect } from "next/navigation";

import { BlogPostView } from "@/components/blog/BlogPostView";
import { blogPostMetadata } from "@/lib/blog-metadata";
import { ROUTES } from "@/lib/routes";
import { BLOG_ENABLED } from "@/lib/sanity/config";
import { loadBlogPost } from "@/services/blog/blog.service";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return blogPostMetadata({ post: BLOG_ENABLED ? await loadBlogPost(slug) : null, lang: "hi" });
}

export default async function HindiBlogPostPage({ params }) {
  if (!BLOG_ENABLED) notFound();

  const { slug } = await params;
  const post = await loadBlogPost(slug);
  if (!post) notFound();

  // A post lives at exactly one URL: its own language's.
  if (post.language !== "hi") permanentRedirect(ROUTES.marketplace.blogPost(post.slug, post.language));

  return <BlogPostView post={post} />;
}
