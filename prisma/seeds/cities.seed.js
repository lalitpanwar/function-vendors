import { cities } from "./data/cities.data.js";

export async function seedCities(prisma) {
  console.log("🌱 Seeding Cities...");

  for (const city of cities) {
    const state = await prisma.state.findUnique({ where: { slug: city.stateSlug } });
    if (!state) {
      console.warn(`State not found: ${city.stateSlug}`);
      continue;
    }

    await prisma.city.upsert({
      where: { stateId_slug: { stateId: state.id, slug: city.slug } },
      update: { name: city.name },
      create: { stateId: state.id, name: city.name, slug: city.slug },
    });
  }

  console.log("✅ Cities Seeded");
}
