import prisma from "../../src/lib/prisma.js";
import { seedRoles } from "./roles.seed.js";
import { seedPermissions } from "./permissions.seed.js";
import { seedUsers } from "./users.seed.js";
import { seedUserRoles } from "./user-roles.seed.js";
import seedEmployees from "./employees.seed.js";
import { seedStates } from "./states.seed.js";
import { seedCities } from "./cities.seed.js";
import { seedLocalities } from "./localities.seed.js";
import { seedProfessions } from "./professions.seed.js";


export async function seedDatabase(){
console.log("🌱 Starting database seeding...");
    await seedRoles(prisma);
    await seedPermissions(prisma);
    await seedUsers(prisma);
    await seedUserRoles(prisma);
    await seedEmployees(prisma);
    await seedStates(prisma);
    await seedCities(prisma);
    await seedLocalities(prisma);
    await seedProfessions(prisma);

    console.log("Database seeding completed");

}