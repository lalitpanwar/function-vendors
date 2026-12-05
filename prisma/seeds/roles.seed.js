import { roles } from "./data/roles.data.js";
export async function seedRoles(prisma) {
  console.log("🌱 Seeding Roles...");


  for (const role of roles) {
    await prisma.role.upsert({
      where: {
        code: role.code,
      },
      update: role,
      create: role,
    });
  }

  console.log("✅ Roles Seeded");
}