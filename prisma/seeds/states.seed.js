import { states } from "./data/states.data.js";

export async function seedStates(prisma) {
  console.log("🌱 Seeding States...");

  for (const state of states) {
    await prisma.state.upsert({
      where: { slug: state.slug },
      update: state,
      create: state,
    });
  }

  console.log("✅ States Seeded");
}
