# Database connection — how to connect

Hathodi uses **PostgreSQL on Neon** (region `ap-southeast-1`, Singapore), accessed through **Prisma 7** with the `pg` driver adapter. This page covers how to connect locally, how to run migrations and seeds, and what to set in production.

---

## 1. The one setting: `DATABASE_URL`

Everything reads a single environment variable from `.env` in the project root:

```env
DATABASE_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require&channel_binding=require"
```

| Part | Where to get it |
|---|---|
| `<user>`, `<password>` | Neon console → your project → **Connect** → role (e.g. `neondb_owner`) |
| `<host>` | Same screen. Use the **pooled** host (contains `-pooler`) for the app |
| `<database>` | Usually `neondb` |
| `sslmode=require` | Required. Neon only accepts encrypted connections |

> `.env` is git-ignored — never commit it, never paste the URL into chat, tickets or code. `.env.example` lists every variable with an empty value.

---

## 2. Where the connection lives in code

| File | What it does |
|---|---|
| `src/lib/prisma.js` | Creates **one** `PrismaClient` using a `pg` `Pool` (max 10 connections, idle connections kept 5 min). In development the client is stored on `globalThis` so hot-reload doesn't open new pools. Import it as `import prisma from "@/lib/prisma"` — **only from repository files** (`src/repositories/**`) |
| `prisma.config.ts` | Tells the Prisma CLI where the schema (`prisma/`), migrations and seed script are, and reads `DATABASE_URL` via `dotenv` |
| `prisma/schema.prisma` + `prisma/models/**` | The schema, split into one file per model. `previewFeatures = ["relationJoins"]` makes every `include` a single SQL query (important because the DB is remote) |

Layering rule: pages / actions → services → **repositories** → `prisma`. No Prisma calls anywhere else.

---

## 3. First-time local setup

```bash
# 1. Install packages (runs `prisma generate` automatically via postinstall)
npm install

# 2. Create .env from the template and fill DATABASE_URL (+ the other keys)
cp .env.example .env

# 3. Create / update all tables
npx prisma migrate deploy

# 4. Base data: roles, permissions, admin user, states/cities/localities, professions
#    (LOCAL ONLY: it creates accounts with the public default passwords from
#     prisma/seeds/data/users.data.js. For a live database use the production
#     mode in section 5 / docs/architecture/07-staged-launch.md.)
npx prisma db seed

# 5. (Optional) ~20 demo professionals for testing the marketplace
node --env-file=.env prisma/seeds/demo/demo-professionals.js
#    remove them again with:  ... demo-professionals.js --clean

# 6. Run the app
npm run dev
```

Check the connection any time with:

```bash
npx prisma migrate status
```

`Database schema is up to date!` means you're connected and every migration is applied.

---

## 4. Everyday commands

| Task | Command |
|---|---|
| See if migrations are pending | `npx prisma migrate status` |
| Apply pending migrations | `npx prisma migrate deploy` |
| Regenerate the client after a schema change | `npx prisma generate` (then **restart `npm run dev`** — the running server keeps the old client) |
| Check the DB matches the schema | `npx prisma migrate diff --from-config-datasource --to-schema prisma` → should say `No difference detected.` |
| Re-seed only permissions (after adding one) | `node --env-file=.env prisma/seeds/run-permissions.js` |
| Browse data | `npx prisma studio` |

**Changing the schema:** edit the model under `prisma/models/`, add a hand-written SQL migration folder in `prisma/migrations/<timestamp>_<name>/migration.sql`, run `migrate deploy`, then `generate`, then restart the dev server. Never edit a migration that has already been applied.

**One-off scripts** (Node files that import `src/lib/prisma.js`) must be run with the env file: `node --env-file=.env your-script.js`. Without it you get `SASL: client password must be a string` (the URL wasn't loaded).

---

## 5. Production (Vercel)

1. **Vercel → Project → Settings → Environment Variables:** add `DATABASE_URL` (same pooled URL format, production database) plus the other keys from `.env.example`.
2. **Region:** `vercel.json` pins the app to `sin1` (Singapore), next to the Neon database. Keep them in the same region — every query otherwise crosses continents (~150–600 ms each).
3. **Build:** `npm install` runs `prisma generate` (postinstall), then `next build`. Nothing else is needed for the client.
4. **Migrations are not run automatically.** Before/at each deploy that adds a migration, run from your machine with the production URL (PowerShell):
   ```powershell
   $env:DATABASE_URL="<production url>"; npx prisma migrate deploy
   ```
   (bash: `DATABASE_URL="<production url>" npx prisma migrate deploy`). Set it in the same window you run Prisma in; otherwise Prisma uses the development URL from `.env`.
5. **Set up a new production database with the guided command**: `npm run db:prod-setup` creates the tables, then seeds the roles/permissions/locations/professions and a single Super Admin whose email and password you type in (the defaults in the repo are public and are refused). It refuses to touch the development database. Never run `demo-professionals.js` against production. Full launch plan, including keeping the site hidden from search engines until it has real data: [`../architecture/07-staged-launch.md`](../architecture/07-staged-launch.md).
6. Neon free plan sleeps after ~5 minutes idle; the first request afterwards takes 1–3 s. A paid plan (or disabling auto-suspend) removes that delay.

---

## 6. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string` | `DATABASE_URL` not loaded — run scripts with `node --env-file=.env …` |
| `PrismaClientValidationError: Unknown field …` in the app | Schema changed but the running dev server has the old client → `npx prisma generate` and restart `npm run dev` |
| Pages suddenly 404 / `Cannot find module …turbopack_runtime.js` | Stale build cache → stop the dev server, delete `.next`, start again. Never run `next build` while `npm run dev` is running |
| Very slow first request | Neon was asleep (free plan) — normal, see §5.5 |
| `P1001: Can't reach database server` | Wrong host, no internet, or the Neon project is paused/deleted — check the Neon console |
| Too many connections | Something is creating extra `PrismaClient`s — always import the shared one from `src/lib/prisma.js` |
