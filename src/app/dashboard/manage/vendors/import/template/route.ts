import { getAccess } from "@/lib/access";
import { CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";
import { findCatalogForUser } from "@/repositories/vendor/catalog.repository";
import { buildGuide, buildTemplate } from "@/services/vendor/vendor-sheet";

/**
 * Excel downloads. ?category=<slug>: one category's template. ?guide=1: the column guide.
 * No parameter: all categories in one file. Templates carry the current catalog items.
 */
export async function GET(request: Request) {
  const access = await getAccess();
  if (!access?.can("MANAGE_VENDORS")) return new Response("Not allowed.", { status: 403 });

  const params = new URL(request.url).searchParams;
  const slug = params.get("category");
  const category = CATEGORIES.find((c) => c !== "OTHER" && CATEGORY_META[c].slug === slug);
  if (slug && !category) return new Response("Unknown category.", { status: 404 });

  const guide = params.has("guide");
  const buffer = guide ? await buildGuide() : await buildTemplate(await findCatalogForUser(access.userId, access.can("APPROVE_VENDORS")), category);
  const name = guide ? "fved-guide" : `fved-${category ? CATEGORY_META[category].slug : "all-vendors"}-template`;

  return new Response(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${name}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
