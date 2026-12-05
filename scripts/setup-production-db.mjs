/**
 * One guided command that prepares a NEW, EMPTY production database:
 *
 *   npm run db:prod-setup
 *
 *   1. asks for the production connection string (typed hidden)
 *   2. REFUSES to continue if it points at the development database from .env
 *   3. asks for the admin's real email and a password (hidden, 10+ characters)
 *   4. creates all tables (prisma migrate deploy)
 *   5. seeds the base data and ONE Super Admin, in production mode
 *   6. counts what is in the database so you can see it worked
 *
 * It never writes the connection string or the password to disk or to the
 * screen. Works the same in PowerShell, cmd and bash (no `VAR=value command`
 * syntax involved). Full plan: docs/architecture/07-staged-launch.md
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import pg from "pg";

// ---------------------------------------------------------------- prompts
// Interactive terminal: read key by key (so secrets are not echoed).
// Piped input (used by tests): read lines from a queue.
const queued = process.stdin.isTTY ? null : readFileSync(0, "utf8").split(/\r?\n/);

function ask(question, { hidden = false } = {}) {
  process.stdout.write(question);
  if (queued) return Promise.resolve((queued.shift() ?? "").trim());

  return new Promise((resolve) => {
    let value = "";
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding("utf8");

    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdin.off("data", onData);
          process.stdout.write("\n");
          return resolve(value.trim());
        }
        if (char === "\u0003") process.exit(1); // Ctrl+C
        if (char === "\u007f" || char === "\b") {
          value = value.slice(0, -1);
        } else {
          value += char;
          if (!hidden) process.stdout.write(char);
        }
      }
    };
    process.stdin.on("data", onData);
  });
}

function stop(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function hostOf(connectionString) {
  try {
    return new URL(connectionString).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** The development database host from .env, to make sure we never touch it by mistake. */
function developmentHost() {
  if (!existsSync(".env")) return null;
  const line = readFileSync(".env", "utf8").match(/^\s*DATABASE_URL\s*=\s*(.+)$/m);
  if (!line) return null;
  return hostOf(line[1].trim().replace(/^["']|["']$/g, ""));
}

function run(label, args, env) {
  console.log(`\n▶ ${label}\n`);
  // shell: true is needed on Windows for npx.cmd; the secrets travel in env, never in the command line.
  const result = spawnSync("npx", args, { stdio: "inherit", shell: true, env: { ...process.env, ...env } });
  if (result.status !== 0) stop(`${label} failed (see the messages above). Nothing else was run.`);
}

// ---------------------------------------------------------------- flow
console.log("\nHathodi: production database setup\n----------------------------------");
console.log("Use a NEW, EMPTY Neon database (project 'hathodi-prod'), never the development one.\n");

const connectionString = await ask("Production connection string (typing is hidden): ", { hidden: true });
const host = hostOf(connectionString);
if (!connectionString.startsWith("postgres") || !host) {
  stop("That is not a Postgres connection string. It should start with postgresql:// (copy it from Neon → Connect).");
}
if (host === developmentHost()) {
  stop(
    `This is your DEVELOPMENT database (${host}), the same one as in .env. Nothing was changed.\n` +
      "  Create the production database as a separate Neon project and use ITS connection string.",
  );
}
if (!host.includes("-pooler")) {
  console.log("  note: this host is not the pooled one (no '-pooler' in the name). The pooled string is recommended for the website.");
}

const adminEmail = await ask("Admin email (the real one you will sign in with): ");
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(adminEmail)) stop("That does not look like an email address.");

const password = await ask("Admin password, 10+ characters (hidden): ", { hidden: true });
if (password.length < 10) stop("The password must be at least 10 characters.");
const again = await ask("Type the password again (hidden): ", { hidden: true });
if (again !== password) stop("The two passwords do not match.");

console.log(`\nDatabase host : ${host}`);
console.log(`Admin email   : ${adminEmail}`);
console.log("This will create the tables and the base data in that database.");
const sure = await ask("Type  yes  to continue: ");
if (sure.toLowerCase() !== "yes") stop("Cancelled. Nothing was changed.");

const env = { DATABASE_URL: connectionString };
run("Creating the tables (prisma migrate deploy)", ["prisma", "migrate", "deploy"], env);
run("Adding base data and the admin (production mode)", ["prisma", "db", "seed"], {
  ...env,
  SEED_PRODUCTION: "true",
  SEED_ADMIN_EMAIL: adminEmail,
  SEED_ADMIN_PASSWORD: password,
});

// ---------------------------------------------------------------- verify
console.log("\n▶ Checking the result\n");
const client = new pg.Client({ connectionString });
try {
  await client.connect();
  const count = async (sql) => Number((await client.query(sql)).rows[0].n);
  const rows = {
    "tables in the database   ": await count("select count(*)::int n from information_schema.tables where table_schema = 'public'"),
    "roles                    ": await count('select count(*)::int n from "Role"'),
    "permissions              ": await count('select count(*)::int n from "Permission"'),
    "cities                   ": await count('select count(*)::int n from "City"'),
    "professions              ": await count('select count(*)::int n from "Profession"'),
    "staff accounts           ": await count('select count(*)::int n from "User"'),
    "professionals (should be 0)": await count('select count(*)::int n from "Professional"'),
  };
  for (const [label, n] of Object.entries(rows)) console.log(`  ${label} ${n}`);
} catch (error) {
  console.log(`  (could not read the counts: ${error.message}; the setup itself above did succeed)`);
} finally {
  await client.end().catch(() => {});
}

console.log("\n✔ Done. Next: close this terminal, then add the SAME connection string to Vercel →");
console.log("  Settings → Environment Variables → DATABASE_URL (Production only). Then deploy.\n");
