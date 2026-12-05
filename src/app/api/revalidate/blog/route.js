/**
 * Sanity webhook: expires the cached blog data the moment a post is
 * published, edited or unpublished, so changes show up on the site at once.
 *
 * Setup (see docs/architecture/05-blog-sanity.md): in Sanity → API → Webhooks,
 * POST to /api/revalidate/blog with the same secret as SANITY_REVALIDATE_SECRET.
 * Requests are checked against Sanity's signature, so nobody else can call it.
 */

import { revalidateTag } from "next/cache";
import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook";

import { BLOG_TAG } from "@/lib/sanity/config";

export async function POST(request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return Response.json({ message: "Webhook is not configured." }, { status: 503 });
  }

  const body = await request.text();
  const signature = request.headers.get(SIGNATURE_HEADER_NAME);
  if (!signature || !(await isValidSignature(body, signature, secret))) {
    return Response.json({ message: "Invalid signature." }, { status: 401 });
  }

  revalidateTag(BLOG_TAG, "max");
  return Response.json({ revalidated: true });
}
