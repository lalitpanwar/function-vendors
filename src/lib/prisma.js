import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis;

// Reuse one client (and its connection pool) across dev hot-reloads —
// creating a new Pool on every reload opened fresh TLS connections to the
// remote DB each time (slow) and leaked the old ones.
function createPrismaClient() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Keep warm connections around: opening one to the remote DB (TLS +
    // auth) costs far more than the query itself.
    max: 10,
    idleTimeoutMillis: 5 * 60 * 1000,
    // ...but don't let idle connections keep one-off scripts (seeds,
    // maintenance) running after their work is done.
    allowExitOnIdle: true,
  });
  return new PrismaClient({
    adapter: new PrismaPg(pool),
    log: ["error"],
  });
}

const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;