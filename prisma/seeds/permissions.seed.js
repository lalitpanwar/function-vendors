import { permissions } from "./data/permissions.data.js";

// Default Permissions granted to each staff role on first seed. After this,
// admins customize per-role permissions from the Roles page — this only
// establishes the sane starting point (skipDuplicates makes it safe to
// re-run without fighting those later customizations).
const DEFAULT_ROLE_PERMISSIONS = {
  // Everything except MANAGE_ROLES — role/permission management is Super-Admin-only.
  ADMIN: permissions.map((p) => p.code).filter((code) => code !== "MANAGE_ROLES"),
  // Can create/edit/update/suspend professional profiles, but not touch other staff.
  EXECUTIVE: ["MANAGE_PROFESSIONALS", "MANAGE_PROFESSIONAL_STATUS"],
  // Can review a professional's documents and approve/reject their profile.
  VERIFIER: ["VERIFY_PROFESSIONALS"],
};

export async function seedPermissions(prisma) {
  console.log("🌱 Seeding Permissions...");

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: {
        code: permission.code,
      },
      update: permission,
      create: permission,
    });
  }

  console.log("✅ Permissions Seeded");

  const allPermissions = await prisma.permission.findMany({ select: { id: true, code: true } });
  const permissionIdByCode = Object.fromEntries(allPermissions.map((p) => [p.code, p.id]));

  // Super Admin always has every permission — not editable via the UI, and
  // kept true in the data itself so any permission added later is granted
  // to Super Admin automatically the next time this seed runs.
  const superAdmin = await prisma.role.findUnique({ where: { code: "SUPER_ADMIN" } });
  if (superAdmin) {
    await prisma.rolePermission.createMany({
      data: allPermissions.map((p) => ({ roleId: superAdmin.id, permissionId: p.id })),
      skipDuplicates: true,
    });
    console.log("✅ Super Admin granted all permissions");
  }

  for (const [roleCode, codes] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    const role = await prisma.role.findUnique({ where: { code: roleCode } });
    if (!role) continue;

    await prisma.rolePermission.createMany({
      data: codes.map((code) => ({ roleId: role.id, permissionId: permissionIdByCode[code] })),
      skipDuplicates: true,
    });
    console.log(`✅ ${roleCode} granted default permissions`);
  }
}
