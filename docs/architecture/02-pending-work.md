# Pending Work

Audited by cross-referencing every Prisma model against the actual codebase (repository files, service/action usage, grep for `prisma.<model>`) — this reflects what's actually wired up today, not what the schema anticipates. Update this doc whenever a gap here gets closed.

## 1. Lead creation still doesn't exist (biggest remaining gap)

The customer-facing marketplace itself is now built — see `docs/architecture/03-marketplace-and-customer.md` for the full picture (SEO profession/city/locality URLs, `/professionals` search, public profiles, `CUSTOMER`-role OTP login via `CustomerAuthDialog`, the `ContactReveal` phone-unlock+credit system, `/my-contacts`, anti-scraping middleware). What's described below is what's still missing on top of that:

- **`Lead` model** is fully readable — both `/dashboard/manage/leads` and `/dashboard/professional/leads` list existing leads — but **nothing anywhere creates one**. There's no `createLead`-style repository function, no action, no customer-facing UI to call/request a callback. `LeadSource` values `SEARCH`/`FEATURED`/`ADVERTISEMENT`/`DIRECT` are all unreachable in practice; only `PROFILE` exists as a default.
- **`ContactReveal` is not `Lead`.** The phone-unlock system answers "did we show this customer the number," and stops there — it does not create a `Lead` row, so a customer calling or WhatsApp-ing a professional today leaves no tracked record on either the staff or professional side. `docs/workflows/03-lead-workflow.md` still describes the originally-planned flow (Customer → Search → Public Profile → OTP Verify → Call Now / Request Callback → **Lead created** → Professional notified) — that plan is accurate as a target, just not yet wired to the reveal moment that now exists.
- **`CUSTOMER` role** is seeded, has real accounts now (via `CustomerAuthDialog`), and is checked in a few places (`isCustomer` on `/my-contacts`, the reveal actions) — but still has no `Permission`/`RolePermission` rows and isn't meant to (see `docs/authentication/02-role-permission.md`), so "what a customer can do" stays scoped to what's hand-built for them (reveal contacts, view own history), not a general permission system.

## 2. Professional profile — planned but unbuilt pieces

- **`ProfessionalReview`** — no repository, service, or UI at all. Because of this, `Professional.averageRating` / `totalReviews` can never move off their defaults; `PublicProfilePreview.jsx` always shows "New · no reviews yet".
- **`ProfessionalGallery`** — no repository, upload action, or UI. The My Profile page (`ProfessionalProfileClient.jsx`) has a "Photo Gallery" section that always renders its empty state, by design, until this is built.
- **`ProfessionalService.isAvailable`** — the field exists (meant to let a professional pause one specific service without removing it) but nothing reads or writes it.
- **`Professional.isFeatured`** — no admin control sets this, and nothing reads it either (it's also what `LeadSource.FEATURED` would depend on).

## 3. In-app notifications

`Notification` model and `NotificationType` enum exist; nothing uses them. The header's notification bell (`DashboardHeader.jsx`) is fully built UI — dropdown, unread badge, "mark all as read" — but is explicitly hardcoded to start empty:

```js
// No notifications backend yet — starts empty rather than showing fake data.
const initialNotifications = [];
```

Wiring this up means: a repository + service to create/list/mark-read notifications, and a producer at each event that should notify someone (new lead, verification decision, document review, etc.).

## 4. Smaller data-hygiene gaps

These fields exist on the schema and are read in a couple of places, but nothing actually writes them yet:

- **`Employee.lastLoginAt`** — never updated by either login flow.
- **`User.emailVerifiedAt`** / **`phoneVerified`** — only ever read (the manage dashboard's "Phone Verified" stat card counts these), never set by a real verification flow. Professionals' OTP login isn't wired to flip `phoneVerified` on success, and there's no email-verification flow for staff.
- **`User.registrationSource`** — never set on any account-creation path (staff creation, professional self-service signup).

## Priority note

Lead creation is still the one with the most leverage — every other piece of this app (professional onboarding, verification, document review, RBAC, and now the whole customer-facing marketplace + phone-reveal system) exists to get a professional profile ready to receive leads and a customer in front of it, and the actual "this became a lead" step still doesn't exist. The obvious next wire-up is inside `ContactReveal`'s reveal action: once a reveal succeeds, also create a `Lead` (`source: PROFILE`, `contactMethod` from which button was clicked). Reviews and notifications both still depend conceptually on leads existing first (a review follows a completed job; a notification's first real use case is "you got a lead").
