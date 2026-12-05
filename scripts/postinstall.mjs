/**
 * Runs after every `npm install`: generates the Prisma client.
 *
 * The schema also has an ERD (database diagram) generator. It draws the diagram
 * with a headless Chromium, which exists on your computer but not on build
 * servers like Vercel, so `prisma generate` would fail there and the whole
 * deploy with it. On a build server (VERCEL or CI is set) the diagram step is
 * therefore switched off; on your own computer it still refreshes prisma/ERD.svg.
 */
import { spawnSync } from "node:child_process";

const onBuildServer = Boolean(process.env.VERCEL || process.env.CI);
const env = { ...process.env, ...(onBuildServer ? { DISABLE_ERD: "true" } : {}) };

if (onBuildServer) console.log("Build server detected: skipping the ERD diagram, generating the Prisma client only.");

// shell: true so the `prisma` command resolves on Windows too.
const result = spawnSync("prisma generate", { stdio: "inherit", shell: true, env });
process.exit(result.status ?? 1);
