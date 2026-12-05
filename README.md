# Function Vendors

Hindi-first local directory of vendors for household functions (shaadi, sagai, mundan, jagran, bhandara, tehrvi, birthday, griha pravesh) in Ghaziabad. Read `docs/PROJECT_BRIEF.md` first: it is the source of truth for scope, stack, data model and order of work.

Next.js 16 (App Router) + React 19, Auth.js v5, Prisma 7 + PostgreSQL (Neon), Tailwind v4 + shadcn/Radix UI, Cloudinary.

> **This is not stock Next.js.** `middleware.js` is renamed to `proxy.js` and defaults to the Node.js runtime. Check `node_modules/next/dist/docs/` before writing routing or data-fetching code. See `AGENTS.md`.

## Status

Started from a copy of the hathodi karigar portal. Done so far: karigar/leads/reviews/blog code removed (staff forgot-password and email verify kept, via SMTP), Prisma schema replaced (Vendor, PriceItem + auth/roles/OTP), staff login and admin shell (users, roles) kept, site renamed. Next: `lib/vendor-fields.ts`, then admin vendor screens. See section 8 of the brief.

## Setup

```
cp .env.example .env     # fill DATABASE_URL (a NEW Neon database), AUTH_SECRET, Cloudinary keys
npm install              # also runs prisma generate
npx prisma migrate dev --name init
npx prisma db seed       # roles, permissions, a Super Admin
npm run dev
```

## Roles

Seeded in `prisma/seeds/data/roles.data.js`. `STAFF_ROLES` (`src/middleware/role.js`) gates `/dashboard/manage/*`: `SUPER_ADMIN`, `ADMIN`, `EXECUTIVE`, `VERIFIER`. `CUSTOMER` signs in with phone + OTP. Permissions are in `prisma/seeds/data/permissions.data.js` and checked through `src/lib/rbac.js`.

## Layout

```
src/app/(auth)/login/office   Staff login
src/app/dashboard/manage/*    Admin panel (overview, users, roles, profile)
src/components/layout/dashboard   Admin shell (sidebar, header)
src/auth, src/proxy.js        Auth.js config, route guard + anti-scraping
prisma/models/*               Multi-file Prisma schema
```
