/**
 * Whether search engines may index this deployment.
 *
 * OFF (everything hidden from Google) when either:
 *   - SITE_INDEXING=false is set, the "not launched yet" switch; or
 *   - NEXT_PUBLIC_SITE_URL is missing, localhost, or a *.vercel.app address,
 *     i.e. a temporary URL that must never be indexed, even if someone forgets the switch.
 * ON otherwise (a real domain, and SITE_INDEXING not "false").
 *
 * Plain ESM with no imports, so both the app and next.config.mjs can use it.
 * See docs/architecture/07-staged-launch.md.
 */

const TEMPORARY_HOSTS = [/^localhost$/i, /^127\./, /\.vercel\.app$/i];

export function isIndexingEnabled(env = process.env) {
  if (String(env.SITE_INDEXING ?? "").toLowerCase() === "false") return false;

  const siteUrl = env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) return false;
  try {
    const { hostname } = new URL(siteUrl);
    return !TEMPORARY_HOSTS.some((pattern) => pattern.test(hostname));
  } catch {
    return false;
  }
}
