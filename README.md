# Hathodi

Local-services marketplace connecting customers with professionals ("karigars"). Next.js 16 (App Router) + React 19, Auth.js v5, Prisma 7 + Postgres, Tailwind v4 + shadcn/Radix UI.

> **This is not stock Next.js.** This install has breaking changes vs. what most training data expects — e.g. `middleware.js` is renamed to `proxy.js` and defaults to the Node.js runtime, not Edge. Before writing routing/data-fetching code, check `node_modules/next/dist/docs/`. See `AGENTS.md`.

## The three areas

```
src/app/
  (auth)/login/*        Login pages — public, no guard
  (dashboard)/manage/*   Staff/admin panel — gated to staff roles
  (dashboard)/professional/*   Karigar's own dashboard — gated to PROFESSIONAL role
  (public)/*             Main marketing website — no guard
```

`manage` and `professional` share one layout shell (`src/components/layout/dashboard/`) driven by an `area` prop; `public` gets its own shell (`src/components/layout/site/`). See `src/components/README.md` for the full component architecture and the rules that keep these three areas from colliding.

## Roles & access control

Seeded roles (`prisma/seeds/data/roles.data.js`), by area:

| Role | Area | Notes |
|---|---|---|
| `SUPER_ADMIN` | `manage` | Full access. Seeded once, not creatable from the UI. |
| `ADMIN`, `EXECUTIVE`, `VERIFIER` | `manage` | Staff roles assignable when creating an Employee (`CREATABLE_EMPLOYEE_ROLES`). |
| `PROFESSIONAL` | `professional` | The karigar. |
| `CUSTOMER` | — | End customer. |

`STAFF_ROLES = [SUPER_ADMIN, ADMIN, EXECUTIVE, VERIFIER]` (`src/middleware/role.js`) is what actually gates `/manage/*`.

**Route guarding** lives in `src/proxy.js` (the Next.js 16 name for what used to be `middleware.js`), backed by three small helpers in `src/middleware/`:
- `auth.js` — classifies a pathname as manage/professional/login
- `role.js` — `STAFF_ROLES` vs `PROFESSIONAL_ROLES`, `isStaff()`/`isProfessional()`
- `redirect.js` — builds the redirect + decides where a logged-in user's "home" is

Role codes are embedded in the JWT/session at sign-in (`src/auth/callbacks.js`) so the proxy never hits the DB per-request. Role changes require the user to log out and back in to take effect.

Unauthenticated visits to `/manage/*` or `/professional/*` redirect to the matching login page with `?callbackUrl=`. Wrong-role visits get sent to wherever they *do* belong. A session with no recognized role is treated as "not really logged in" (can still reach the login pages) rather than getting stuck.

### Login paths

| Path | Who | Credentials |
|---|---|---|
| `/login` | picker | — |
| `/login/office` | staff | email + password |
| `/login/professional` | karigar | phone + OTP |

Local-development login created by `npx prisma db seed`: `admin@hathodi.com` / `Admin@123` (SUPER_ADMIN). **Local only**: a live database must be seeded in production mode with your own password (see `docs/architecture/07-staged-launch.md`).

## Layered architecture

`app/ (page)` → `actions/` (validate + call service) → `services/` (business rules) → `repositories/` (Prisma only). See the `README.md` in each of those folders for the one-line contract.

## What's built

- **Users** (`/manage/users`) — list with search, Role/Status faceted filters, row selection, bulk Activate/Deactivate. Rows belonging to an Employee show a "Manage in Employees" link instead of the activate/deactivate control, and can't be checked for bulk action — see "Employee status" below.
- **Employees** (`/manage/employees`) — list with search, Role/Status faceted filters, row selection, bulk status change (Activate / Mark On Leave / Suspend / Terminate). "Add Employee" opens in a dialog (`shared/FormDialog`) instead of navigating to a page. Creating an employee does User + Employee + role assignment in one transaction (`src/services/office-user/create-employee.service.js`), with an auto-generated employee code.
- **Dashboard** (`/manage/dashboard`) — real stat cards + recent-users widget, no fake data.
- **Auth** — office (email/password) and professional (phone/OTP) login, both wired through Auth.js v5; route guarding as above.
- **Theming** — Roboto everywhere (light + dark), branded primary color threaded through buttons/focus rings/active nav state, shadcn component library expanded (card, dialog, select, tabs, calendar, sonner, alert, breadcrumb, checkbox, etc.).

### Employee status (identity vs. role vs. employment record)

`Employee.status` (`ACTIVE | ON_LEAVE | SUSPENDED | TERMINATED`) is the one control point for a staff member's access — deliberately kept separate from three things that must *not* get deleted just because someone leaves:

- `User` — the account/identity, permanent.
- `UserRole` — the role grant. Removed **only** when status becomes `TERMINATED` (`deleteUserRolesByCode`, restricted to `CREATABLE_EMPLOYEE_ROLES`).
- `Employee` — the employment record (employee code, joining date, manager). Never deleted, so re-hiring / re-activating preserves history instead of starting over.

Changing status also syncs `User.isActive = status === "ACTIVE"` in the same transaction (`src/services/office-user/update-employee-status.service.js`), so the Users list and the Employees list can never show a different answer for the same person.

**Single source of truth**: because of that sync, the Users page's own Activate/Deactivate control is disabled for any row that has an `Employee` record — both in the UI (`UserRowActions.jsx` swaps in a link to `/manage/employees`, `getRowCanSelect` blocks the checkbox) and in the service layer as defense-in-depth (`updateUserStatus`/`updateUsersActive` reject or filter out employee ids even if called directly). Only the Employees page can change an employee's access.

### Gotchas worth knowing before touching this code

- **Radix `Dialog` + `sonner` `Toast` both render into the browser's native top-layer.** Cross-top-layer stacking is insertion-order based, not `z-index` based — bumping a toast's `z-index` does nothing if a dialog is still mounted above it. If a toast needs to appear right as a dialog closes, either fire it after the dialog has actually unmounted (see `CreateEmployeeForm.jsx`'s ~150ms delay) or, if the dialog stays open (error paths), show an inline `Alert` instead of a toast.
- **`prisma migrate dev` needs a TTY** and fails outright in non-interactive shells/CI. For enum or other schema changes here, hand-write the migration SQL (see `prisma/migrations/20260818063433_update_employee_status_enum/`) and apply with `npx prisma migrate deploy`, which doesn't require a prompt.

## Local dev

```bash
npm run dev              # Turbopack dev server, http://localhost:3000
npx prisma generate       # after any schema change
npx prisma db seed        # re-seed roles/users/employees (idempotent, upsert-based)
```

If Prisma throws a "column does not exist" error after pulling schema changes, run `prisma generate` and restart the dev server — the generated client can go stale relative to `schema.prisma` without a restart.
