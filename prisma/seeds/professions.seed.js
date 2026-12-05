import { professions } from "./data/professions.data.js";

export async function seedProfessions(prisma) {
  console.log("🌱 Seeding Professions & Services...");

  for (const profession of professions) {
    const createdProfession = await prisma.profession.upsert({
      where: { slug: profession.slug },
      update: { name: profession.name },
      create: { name: profession.name, slug: profession.slug },
    });

    for (const service of profession.services) {
      await prisma.professionService.upsert({
        where: {
          professionId_slug: { professionId: createdProfession.id, slug: service.slug },
        },
        update: { name: service.name },
        create: {
          professionId: createdProfession.id,
          name: service.name,
          slug: service.slug,
        },
      });
    }
  }

  console.log("✅ Professions & Services Seeded");
}
