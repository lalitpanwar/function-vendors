import { userRoles } from "./data/user-roles.data.js";
export async function seedUserRoles(prisma) {
  console.log("🌱 Seeding User Roles...");

  for (const item of userRoles) {
    const user = await prisma.user.findUnique({
      where: {
        email: item.userEmail,
      },
    });

    const role = await prisma.role.findUnique({
      where: {
        code: item.roleCode,
      },
    });

    if (!user || !role) {
      console.warn(
        `⚠️ User or Role not found: ${item.userEmail} - ${item.roleCode}`
      );
      continue;
    }

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: user.id,
          roleId: role.id,
        },
      },
      update: {},
      create: {
        userId: user.id,
        roleId: role.id,
      },
    });
  }

  console.log("✅ User Roles Seeded");
}