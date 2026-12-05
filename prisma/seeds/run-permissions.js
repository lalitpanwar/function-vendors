// Re-seed only Permissions (+ default role grants) — safe to re-run; used
// when a new permission is added without re-running the whole seed.
import prisma from "../../src/lib/prisma.js";
import { seedPermissions } from "./permissions.seed.js";

await seedPermissions(prisma);
await prisma.$disconnect();
