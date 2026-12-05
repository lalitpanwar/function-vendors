/**
 * Runs after every `npm install`: generates the Prisma client.
 */
import { spawnSync } from "node:child_process";

// shell: true so the `prisma` command resolves on Windows too.
const result = spawnSync("prisma generate", { stdio: "inherit", shell: true });
process.exit(result.status ?? 1);
