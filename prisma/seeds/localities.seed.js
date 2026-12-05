import { localities } from "./data/localities.data.js";

export async function seedLocalities(prisma) {
  console.log("🌱 Seeding Localities...");

  for (const locality of localities) {
    // City.slug is only unique per state, not globally, so this is a lookup not a unique fetch
    const city = await prisma.city.findFirst({ where: { slug: locality.citySlug } });
    if (!city) {
      console.warn(`City not found: ${locality.citySlug}`);
      continue;
    }

    await prisma.locality.upsert({
      where: { cityId_slug: { cityId: city.id, slug: locality.slug } },
      update: { name: locality.name, pincode: locality.pincode },
      create: {
        cityId: city.id,
        name: locality.name,
        slug: locality.slug,
        pincode: locality.pincode,
      },
    });
  }

  console.log("✅ Localities Seeded");
}
