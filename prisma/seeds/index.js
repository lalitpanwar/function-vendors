import prisma from "../../src/lib/prisma.js";
import { seedRoles } from "./roles.seed.js";
import { seedPermissions } from "./permissions.seed.js";
import { seedUsers } from "./users.seed.js";
import { seedUserRoles } from "./user-roles.seed.js";
import { seedCatalog } from "./catalog.seed.js";
import { seedDemoVendors } from "./vendors.seed.js";


export async function seedDatabase(){
console.log("🌱 Starting database seeding...");
    await seedRoles(prisma);
    await seedPermissions(prisma);
    await seedUsers(prisma);
    await seedUserRoles(prisma);
    await seedCatalog(prisma);

    // Demo vendors: on by default for local seeding, off in production mode.
    // Force with SEED_DEMO_VENDORS=true (or false).
    const demo = process.env.SEED_DEMO_VENDORS ?? (process.env.SEED_PRODUCTION === "true" ? "false" : "true");
    if (demo === "true") await seedDemoVendors(prisma);

    console.log("Database seeding completed");

}