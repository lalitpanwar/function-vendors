import { catalogData } from "./data/catalog.data.js";

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function seedCatalog(prisma) {
  console.log("🌱 Seeding Catalog (services & products)...");

  for (const [category, items] of Object.entries(catalogData)) {
    for (const [index, [kind, name, defaultUnit]] of items.entries()) {
      const slug = slugify(name);
      await prisma.catalogItem.upsert({
        where: { category_slug: { category, slug } },
        // Keep admin edits (name, unit, order) on re-run: only create.
        update: {},
        create: { category, kind, name, slug, defaultUnit, sortOrder: index },
      });
    }
  }

  console.log("✅ Catalog Seeded");
}
