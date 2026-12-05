import prisma from "../../src/lib/prisma.js";
import { seedRoles } from "./roles.seed.js";
import { seedPermissions } from "./permissions.seed.js";
import { seedUsers } from "./users.seed.js";
import { seedUserRoles } from "./user-roles.seed.js";
import { seedCatalog } from "./catalog.seed.js";


export async function seedDatabase(){
console.log("🌱 Starting database seeding...");
    await seedRoles(prisma);
    await seedPermissions(prisma);
    await seedUsers(prisma);
    await seedUserRoles(prisma);
    await seedCatalog(prisma);

    console.log("Database seeding completed");

}