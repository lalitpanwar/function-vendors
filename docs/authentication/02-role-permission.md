# Roles & Permissions

## Roles

Seeded in `prisma/seeds/data/roles.data.js`, managed at `/dashboard/manage/roles`:

| Code          | Display Name | Area                                    |
| ------------- | ------------ | ---------------------------------------- |
| `SUPER_ADMIN` | Super Admin  | Staff (full access)                      |
| `ADMIN`       | Admin        | Staff                                    |
| `EXECUTIVE`   | Executive    | Staff                                    |
| `VERIFIER`    | Verifier     | Staff (document/profile review only)     |
| `PROFESSIONAL`| Professional | Karigar-facing app                       |
| `CUSTOMER`    | Customer     | Public/customer-facing app               |

A `User` can hold multiple roles at once (`UserRole` join table) — e.g. someone could be both an `ADMIN` and a `PROFESSIONAL` on the same account. In the four staff roles, every user also has an `Employee` record — "Employee" itself is not a role, just the record that exists for anyone on staff, independent of which role(s) they currently hold.

The **Roles page** (`/dashboard/manage/roles`) lets staff:
- View all roles, how many users hold each and how many permissions each has
- Add a new role (`code` set once at creation, never editable afterward)
- Edit a role's display name/description
- Assign/remove **Permissions** per role (see below)
- Activate/deactivate a role (soft toggle — deactivating does **not** remove the role from anyone who already has it; Super Admin can't be deactivated)

## How authorization works

Two layers, checked at two different points:

- **`src/middleware/role.js`** — coarse **area** gating, role-based: `STAFF_ROLES` (`SUPER_ADMIN`/`ADMIN`/`EXECUTIVE`/`VERIFIER`) can reach `/dashboard/manage`, `PROFESSIONAL_ROLES` can reach `/dashboard/professional`. This answers "is this person staff at all" — the right level for a broad role check, left as-is.
- **`src/lib/rbac.js`** — fine-grained **action** gating, permission-based: "can this specific staff member do this specific thing." Every mutating Server Action under `/dashboard/manage` that isn't login/logout calls `requirePermission("SOME_CODE")` as its first line, e.g.:
  ```js
  export async function createRoleAction(data) {
    const denied = await requirePermission("MANAGE_ROLES");
    if (denied) return denied;
    // ...
  }
  ```
  This is checked live against the `RolePermission` table on every call — no caching, so changing a role's permissions from the Roles page takes effect immediately for anyone holding that role, no re-login needed.

  `src/lib/permissions.js` is a separate, smaller file — role-*eligibility* checks (e.g. `isManagerEligible`, "which roles can be picked as a manager") that are safe to import into Client Components since they don't touch the database. Don't confuse it with `rbac.js`, which is server-only (calls `auth()`, hits Postgres).

**Session caching caveat:** `roles` are read into the JWT only at sign-in (`src/auth/callbacks.js`). If someone's *role membership* changes (a role added/removed from their account), they need to log out and back in to see it. Permission *assignments* on a role they already hold, however, are checked fresh from the database every time — those apply instantly.

If you create a brand-new role from the Roles page, it's assignable to users immediately but starts with **zero permissions** — it can't do anything under `/dashboard/manage` until you check some boxes in its Permissions dialog.

## Permission / RolePermission

`Permission` ([permission.prisma](../../prisma/models/auth/permission.prisma)) and `RolePermission` ([role-permission.prisma](../../prisma/models/auth/role-permission.prisma)) form a standard many-to-many between `Role` and `Permission`, mirroring the `Professional ↔ Profession ↔ Service` pattern elsewhere in the schema:

```
Role  1───* RolePermission *───1  Permission
```

9 permissions are seeded (`prisma/seeds/data/permissions.data.js`), one per real capability in the manage panel:

`MANAGE_USERS`, `MANAGE_ROLES`, `MANAGE_EMPLOYEES`, `ASSIGN_MANAGER`, `MANAGE_PROFESSIONALS`, `VERIFY_PROFESSIONALS`, `MANAGE_PROFESSIONAL_STATUS`, `MANAGE_LOCATIONS`, `MANAGE_CATALOG`

**Defaults, seeded once (`prisma/seeds/permissions.seed.js`) and then editable from the Roles page:**

| Role | Permissions |
| --- | --- |
| `SUPER_ADMIN` | all 9 — hardcoded, can't be changed via the UI or the action (see below) |
| `ADMIN` | everything except `MANAGE_ROLES` (role/permission management is Super-Admin-only) |
| `EXECUTIVE` | `MANAGE_PROFESSIONALS`, `MANAGE_PROFESSIONAL_STATUS` |
| `VERIFIER` | `VERIFY_PROFESSIONALS` |
| `PROFESSIONAL`, `CUSTOMER` | not assignable — see below |

### What each staff role can actually do (in plain terms)

- **Executive** — works professionals only, not other staff. Can create a professional profile, edit their address/professions/services/service areas, and suspend/block/reactivate an already-verified one (`MANAGE_PROFESSIONALS` + `MANAGE_PROFESSIONAL_STATUS`). Has **no** access to Users, Roles, Employees, Managers, Locations, or Professions & Services — those nav items don't even render for them (see "Nav-item visibility" below), and the underlying actions would refuse them anyway if called directly.
- **Verifier** — reviews pending applications. On a professional's detail page (`/dashboard/manage/professionals/[id]`), the Documents step lets them open each uploaded Aadhaar photo full-size and mark it Verified or Rejected (rejecting requires a remark explaining why — see `DocumentsReviewPanel.jsx` / `review-professional-document.action.js`, gated by `VERIFY_PROFESSIONALS`). The Verification step then lets them approve or reject the profile as a whole, which also requires a remark (`VerificationPanel.jsx` / `verify-professional.action.js`) — stored on `Professional.verificationRemarks` and shown back to the professional if rejected. A Verifier can't suspend an already-active professional (`MANAGE_PROFESSIONAL_STATUS`) or edit their profile fields (`MANAGE_PROFESSIONALS`) — reviewing is a distinct capability from managing.
- **Admin** — everything Executive and Verifier can do, plus Users/Employees/Managers/Locations/Professions & Services. Only Roles is off-limits.
- **Super Admin** — everything, including Roles.

**Only staff roles (`STAFF_ROLES` in `src/middleware/role.js`: `SUPER_ADMIN`/`ADMIN`/`EXECUTIVE`/`VERIFIER`) can hold these permissions at all.** They're Employee-only capabilities — `PROFESSIONAL` and `CUSTOMER` aren't Employees, never reach `/dashboard/manage` (the middleware blocks them), and have no business with "manage other people's records" style access. Their own access is self-service by nature (edit their own profile, manage their own listings/account) — a role check (`isProfessional`/`isCustomer`), not a `Permission`/`RolePermission` row. Concretely:
- The Roles page's "Permissions" button doesn't even render for these two roles — they show "Self-service role — no manage-panel permissions" instead, so there's no checkbox grid to misclick in the first place.
- `update-role-permissions.service.js` also refuses server-side (`STAFF_ROLES.includes(role.code)`), so this holds even if someone calls the action directly.

**Super Admin is special-cased on top of that, not just seeded generously.** `update-role-permissions.service.js` and `update-role-status.service.js` both refuse to touch Super Admin (can't strip its permissions, can't deactivate the role) regardless of who's asking — including a Super Admin acting on themselves. The Roles page reflects this: Super Admin's Permissions dialog shows everything checked and disabled, with no Save button, and the row's "Deactivate" menu item is hidden.

## Nav-item visibility follows permissions too

`src/data/navigation/manage.navigation.js` items can declare an optional `permission` field. `DashboardShell` fetches the signed-in user's granted permission codes (`getPermissionCodes` in `rbac.js`) and passes them to `DashboardSidebar`, which drops any item the user's roles don't grant, then drops any nav group left empty. This is on top of the action-level `requirePermission` gate, not instead of it — hiding the link is just so staff aren't shown a page they can't do anything on; the action itself is still the real enforcement if someone navigates there directly.

## Who's shown in the header/sidebar

The signed-in user's role(s) are shown right next to their name in both the sidebar's account menu (bottom-left) and the header's avatar dropdown (top-right) — formatted from the session's role codes (`formatRoleLabels` in `lib/utils.js`), no extra DB query needed since the codes already match each `Role.displayName` 1:1 (e.g. `SUPER_ADMIN` → "Super Admin"). Both menus also link to **My Profile** (`/dashboard/manage/profile` for staff, `/dashboard/professional/profile` for professionals) right above Log out — see `docs/authentication/03-professional-self-service.md` for the shared `ProfileCard` component both pages use.

## What's still role-based, not permission-based (known gaps)

- `update-user-avatar.action.js` (photo upload on Employee/Professional detail pages) isn't gated by a permission — it's used across both entity types and doesn't map cleanly to one of the 9 codes. Low risk (touches only `User.avatarUrl`/Cloudinary), but worth revisiting if avatar upload ever needs restricting.
- A few Client Components still read `isManagerEligible`/role-array helpers from `lib/permissions.js` for **UI hints only** (e.g. hiding a field before the user even tries). The real gate is always the server-side `requirePermission` call — these are just to avoid showing controls that would get rejected anyway.
- Nav-item visibility currently only hides **top-level nav links** — a staff member who directly navigates to a URL they have no permission link for can still *view* that page's data (the underlying mutating actions refuse them, but the read/list itself isn't page-gated). Same as most list pages already were before nav filtering existed; not a new gap, just not closed by this pass.
