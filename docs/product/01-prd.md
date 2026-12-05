# Hathodi — Product Requirements Document (PRD)

| | |
|---|---|
| **Product** | Hathodi — trusted local-services marketplace |
| **Document owner** | Product / Engineering |
| **Status** | Living document — v1.0 (written 2026-10-16 from `docs/` + current codebase) |
| **Related** | [User stories](./02-user-stories.md) · [Feature status](./03-feature-status.md) · [Roadmap](./04-roadmap.md) · [Lead module spec](./05-lead-module-spec.md) · [Schema reference](../database/05-schema-reference.md) |

---

## 1. Summary

Hathodi connects **customers** with **verified local professionals** ("karigars"), such as plumbers, electricians and carpenters, in their city and locality. Every professional is checked by Hathodi staff before the profile goes live. Customers find professionals through SEO-friendly search pages and unlock a professional's phone number after a one-time OTP check. The plan is to record every contact as a **Lead** for the professional.

The product has three surfaces:

1. **Marketplace** (public site): search, browse and contact professionals.
2. **Manage panel** (staff): onboard, verify and moderate professionals, and manage staff, roles, locations and the service catalog.
3. **Professional dashboard**: the karigar's self-service onboarding, profile and leads.

## 2. Problem statement

- **Customers** cannot easily find a *trustworthy* local tradesperson. Listings on classified sites and WhatsApp groups are unverified, out of date and spam-heavy.
- **Professionals**, many of them not tech-savvy, have no simple way to get discovered online beyond word of mouth.
- **Hathodi as a business** needs a moderated supply side (verified professionals) and a measurable demand side (leads) so it can later earn from that connection through subscriptions, featured listings or commission.

## 3. Goals and non-goals

### Goals

| # | Goal | How it is measured |
|---|---|---|
| G1 | Build a supply of **verified** professionals across cities and localities | # of ACTIVE professionals; time from PENDING to ACTIVE |
| G2 | Rank organically for "*{profession} in {city/locality}*" searches | Indexed pages; organic sessions; sitemap coverage |
| G3 | Turn visits into **tracked contacts (Leads)** | Contact reveals per day; leads per professional; reveal→lead rate |
| G4 | Keep contact details safe from scraping and spam | Blocked scraper requests; reveals per customer per day ≤ credit cap |
| G5 | Make staff operations auditable and permission-controlled | Every mutating staff action gated by a permission; created/verified-by recorded |

### Non-goals (for the current phase)

- Online payments, booking slots or job scheduling inside the app.
- In-app chat between customer and professional.
- A native mobile app (the web app should be mobile-first instead).
- Commission billing. This is a future business-model decision (see §11).

## 4. Users and personas

| Persona | Role code | Description | Primary surface |
|---|---|---|---|
| **Customer** | `CUSTOMER` | Household or small business that needs a service done | Marketplace |
| **Professional (Karigar)** | `PROFESSIONAL` | Independent tradesperson. Often mobile-only, Hindi-first, low digital literacy | Professional dashboard |
| **Executive** | `EXECUTIVE` | Field/ops staff who onboard professionals and maintain their profiles | Manage panel |
| **Verifier** | `VERIFIER` | Staff who verify a pending professional over a video/audio call and approve or reject them | Manage panel |
| **Admin** | `ADMIN` | Operations lead. Manages staff, locations and catalog | Manage panel |
| **Super Admin** | `SUPER_ADMIN` | Owner. Full access, including roles and permissions | Manage panel |

One `User` identity can hold several roles. **One phone number can belong to only one account type** (Staff, Professional or Customer).

## 5. Core user journeys

### 5.1 Supply: getting a professional live

```
Professional self-signs up (phone + OTP)      ─┐
        or                                    ├─► Profile PENDING
Executive creates profile in Manage panel     ─┘
        │
        ▼
Fill: Profile → Address → Professions & Services → Service Areas
        │
        ▼
Verifier does a VIDEO or AUDIO call
  • VIDEO: sees an ID on camera (Aadhaar / Voter ID / Driving Licence)
  • AUDIO: confirms name + address verbally
        │
        ├─ approve (remark required) ─► ACTIVE  ─► visible on marketplace
        └─ reject  (remark required) ─► REJECTED (terminal)

ACTIVE ⇄ SUSPENDED ⇄ BLOCKED   (staff moderation, repeatable)
```

### 5.2 Demand: a customer contacting a professional

```
Google search / homepage
        │
        ▼
/{profession}/{city}/{locality}  or  /professionals?profession=&city=
        │
        ▼
Public profile (/professionals/{name}-{code})  — no phone number shown
        │
        ▼
"Call Now" / "WhatsApp"  ─► not logged in? ─► CustomerAuthDialog (phone → OTP → name if new)
        │
        ▼
Credit check: 4 new professionals / customer / IST day (re-opening the same one is free)
        │
        ▼
Number shown in a confirmation dialog  ─► [TARGET] Lead created + professional notified
        │
        ▼
Customer can see their history at /my-contacts
```

The steps marked **[TARGET]** are not built yet. See [Lead module spec](./05-lead-module-spec.md).

## 6. Functional requirements

Priority: **P0** = required for launch · **P1** = soon after launch · **P2** = later.
Status: ✅ built · 🟡 partial · ❌ not built.

### 6.1 Authentication and accounts

| ID | Requirement | Priority | Status |
|---|---|---|---|
| AUTH-1 | Staff log in with email + password at `/login/office` | P0 | ✅ |
| AUTH-2 | Professionals sign up / log in with phone + 6-digit OTP. The same flow creates the account if it does not exist | P0 | ✅ |
| AUTH-3 | Customers log in with phone + OTP through a dialog (no separate page). Name is asked only for new accounts | P0 | ✅ |
| AUTH-4 | OTPs are hashed, expire after 5 min and are attempt-limited | P0 | ✅ |
| AUTH-5 | OTPs are delivered by a real **SMS gateway** (currently the code is shown on screen) | **P0** | ❌ |
| AUTH-6 | One phone number = one account type. Enforced at send-OTP time and again at login | P0 | ✅ |
| AUTH-7 | Route guarding by area (staff → `/dashboard/manage`, professional → `/dashboard/professional`) | P0 | ✅ |
| AUTH-8 | Record `lastLoginAt`, `phoneVerified`, `registrationSource` on login/signup | P1 | ❌ |
| AUTH-9 | Staff email verification | P2 | ❌ |

### 6.2 Roles and permissions (RBAC)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| RBAC-1 | Seeded roles: Super Admin, Admin, Executive, Verifier, Professional, Customer | P0 | ✅ |
| RBAC-2 | 9 permissions gate every mutating staff action (`requirePermission`), checked live against the database | P0 | ✅ |
| RBAC-3 | Roles page: create/edit/activate roles and assign permissions. Super Admin is locked | P0 | ✅ |
| RBAC-4 | Sidebar items are hidden when the user lacks the permission | P1 | ✅ |
| RBAC-5 | Read-only list pages are also permission-gated, not only nav-hidden | P1 | ❌ |
| RBAC-6 | New permissions for upcoming modules (`MANAGE_LEADS`, `MODERATE_REVIEWS`, `MANAGE_FEATURED`) | P1 | ❌ |

### 6.3 Staff and employee management

| ID | Requirement | Priority | Status |
|---|---|---|---|
| EMP-1 | Create employee (User + Employee + role in one transaction, auto `EMP0001` code) | P0 | ✅ |
| EMP-2 | Employee status ACTIVE / ON_LEAVE / SUSPENDED / TERMINATED. Terminate removes the role grant and keeps the records | P0 | ✅ |
| EMP-3 | Assign manager and team hierarchy | P1 | ✅ |
| EMP-4 | Assign coverage areas (state/city/locality) to employees | P1 | ✅ |
| EMP-5 | Block termination while professionals are still assigned to the employee (no auto-unassign) | P1 | ❌ |
| EMP-6 | Users list with search, filters and bulk activate/deactivate (employee rows managed only from Employees) | P0 | ✅ |

### 6.4 Professional onboarding and verification

| ID | Requirement | Priority | Status |
|---|---|---|---|
| PRO-1 | Executive can create and edit a professional profile (wizard) | P0 | ✅ |
| PRO-2 | Professional self-service onboarding wizard: Profile, Address, Professions & Services, Service Areas, with a live public-profile preview | P0 | ✅ |
| PRO-3 | Each professional gets a unique `professionalCode` (e.g. `PRF000003`) | P0 | ✅ |
| PRO-4 | Per-service price. Service areas can be a locality or the whole city | P0 | ✅ |
| PRO-5 | Verifier approves/rejects after a **video or audio call**. VIDEO needs the ID type seen; AUDIO needs name+address confirmed; a remark is always required | P0 | ✅ |
| PRO-6 | Rejection remark is shown to the professional | P0 | ✅ |
| PRO-7 | Staff can move ACTIVE ⇄ SUSPENDED ⇄ BLOCKED | P0 | ✅ |
| PRO-8 | Avatar/photo upload through Cloudinary | P0 | 🟡 code done, **Cloudinary credentials missing** |
| PRO-9 | ~~Aadhaar document upload + document review~~ | — | ❌ removed (2026-10-20): storing Aadhaar copies is not allowed; identity is checked only on the audio/video verification call |
| PRO-10 | Portfolio gallery (max 10 images/videos) | P1 | ❌ |
| PRO-11 | Professional can pause one service (`isAvailable`) | P2 | ❌ |
| PRO-12 | Admin can mark a professional as **Featured** | P2 | ❌ |

### 6.5 Master data (locations and catalog)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| MST-1 | State → City → Locality hierarchy, seeded with Indian cities. City slugs are unique nationally | P0 | ✅ |
| MST-2 | Staff can add localities | P0 | ✅ |
| MST-3 | Profession → Service catalog with images, managed by staff (CRUD) | P0 | ✅ |
| MST-4 | A profession in use cannot be deleted | P0 | ✅ |

### 6.6 Marketplace (customer-facing)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| MKT-1 | Homepage | P0 | ✅ |
| MKT-2 | SEO pages: `/{profession}`, `/{profession}/{city}`, `/{profession}/{city}/{locality}`, `/cities`, `/cities/{city}` | P0 | ✅ |
| MKT-3 | Search `/professionals?profession=&city=&page=` | P0 | ✅ |
| MKT-4 | Public profile at a canonical slug. Old or renamed slugs 301 to the current one | P0 | ✅ |
| MKT-5 | Only ACTIVE professionals are publicly visible | P0 | ✅ |
| MKT-6 | Locality pages with fewer than 3 professionals are `noindex` and left out of the sitemap | P0 | ✅ |
| MKT-7 | Auto-generated `sitemap.xml` and `robots.txt` | P0 | ✅ |
| MKT-8 | Phone number is never in the page HTML. It is revealed only through a server action after OTP | P0 | ✅ |
| MKT-9 | 4 reveal credits per customer per IST day. Re-revealing the same professional the same day is free | P0 | ✅ |
| MKT-10 | `/my-contacts`: customer's contact history and today's credits | P0 | ✅ |
| MKT-11 | Anti-scraping: block scraper user agents and limit to 60 requests/min per IP. Search and social bots are never blocked | P0 | ✅ |
| MKT-12 | Ratings and reviews shown on the profile | P1 | ❌ |
| MKT-13 | "Request Callback" as a second contact option | P1 | ❌ |
| MKT-14 | Rate limiter shared across instances (Redis/Upstash) | P1 | ❌ |

### 6.7 Leads

| ID | Requirement | Priority | Status |
|---|---|---|---|
| LEAD-1 | Lead list in the Manage panel and the Professional dashboard | P0 | ✅ (list only) |
| LEAD-2 | **Create a Lead when a contact reveal succeeds** (`CALL_NOW`) | **P0** | ❌ |
| LEAD-3 | Create a Lead on "Request Callback" (`CALLBACK`) | P1 | ❌ |
| LEAD-4 | Lead status lifecycle (beyond `CREATED`) | P1 | ❌ |
| LEAD-5 | Lead source tracking (PROFILE / SEARCH / FEATURED / ...) | P1 | 🟡 enum only |

### 6.8 Notifications

| ID | Requirement | Priority | Status |
|---|---|---|---|
| NOTIF-1 | In-app notification bell (UI) | P0 | 🟡 UI built, no backend |
| NOTIF-2 | Notify the professional on a new lead | P0 | ❌ |
| NOTIF-3 | Notify the professional on a verification decision | P1 | ❌ |
| NOTIF-4 | SMS/WhatsApp notification to the professional on a new lead | P1 | ❌ |

### 6.9 Reviews

| ID | Requirement | Priority | Status |
|---|---|---|---|
| REV-1 | Customer can rate (1–5) and review a professional, once per professional | P1 | ❌ |
| REV-2 | A review must come from a customer with an existing lead or reveal for that professional | P1 | ❌ |
| REV-3 | Staff moderation (`isApproved`) before a review counts | P1 | ❌ |
| REV-4 | `averageRating` / `totalReviews` recalculated when reviews are approved | P1 | ❌ |

## 7. Business rules

1. **User:** phone is unique and required. Name and password are optional (OTP accounts have no password).
2. **Professional:** one profile per user. New profiles start as `PENDING`, and only a staff member with `VERIFY_PROFESSIONALS` can make one `ACTIVE`.
3. **REJECTED is terminal.** Someone who re-applies gets a fresh profile.
4. **SUSPENDED** is a temporary hold and **BLOCKED** is serious. Both are hidden from the marketplace. In other respects the system treats them the same today.
5. **Records are never hard-deleted** for employees or once-active professionals. Status changes are used instead.
6. **Employee termination** removes only the staff role. User and Employee records stay so the person can be rehired.
7. **Contact credits:** 4 *new* professionals per customer phone per IST calendar day.
8. **Gallery:** at most 10 items per professional (application-level rule).
9. **No ID documents are stored.** The ProfessionalDocument table was dropped (migration `20261020090000_remove_document_uploads`). The verification call records only which ID type was seen (`verificationDocumentType`) — never a number or an image.
10. **Reviews:** one per customer per professional. A review counts only after approval.
11. **Permissions** apply instantly. **Role membership** changes need the user to log in again.

## 8. Non-functional requirements

| Area | Requirement |
|---|---|
| **Performance** | Marketplace pages are server-rendered and SEO-friendly. Sitemap data comes from a single query pass |
| **Mobile** | Mobile-first layouts. Professionals mostly use low-end Android phones |
| **Security** | bcrypt passwords, hashed OTPs, permission checks inside every server action, phone numbers never in public HTML, scraper blocking |
| **Privacy** | Customer phone numbers are stored only for reveal/lead records. Professional ID numbers are not stored in plain view |
| **Reliability** | Prisma migrations are hand-written and applied with `migrate deploy` (CI-safe) |
| **Observability** | `createdBy`/`verifiedBy`/`assignedTo` employee IDs on professionals for audit |
| **Localisation** | English UI today. Hindi is a future need for professionals (P2) |
| **Scalability** | The in-memory rate limiter works on one Node process only. Move to Redis before scaling out |

## 9. Tech stack

Next.js 16 (App Router, `proxy.js`) · React 19 · Auth.js v5 · Prisma 7 + PostgreSQL · Zod · Tailwind v4 + shadcn/ui · Cloudinary.
Layering: `app → actions (validate + authorize) → services (business rules) → repositories (Prisma only)`.

## 10. Success metrics (KPIs)

| Metric | Target (first 90 days after public launch) |
|---|---|
| ACTIVE professionals | Set by ops per launch city |
| Median PENDING → ACTIVE time | ≤ 2 working days |
| Indexed SEO pages | Every profession × city combo with ≥1 professional |
| Contact reveals / day | Tracked from day 1 |
| Reveals that become Leads | 100% (once LEAD-2 ships) |
| Customer OTP completion rate | ≥ 70% of dialogs opened |

## 11. Risks and open questions

| # | Item | Notes / decision needed |
|---|---|---|
| R1 | **No SMS gateway**. OTP is shown on screen, so the OTP gate is not a real barrier | Must fix before public launch. Pick a provider (MSG91 / Twilio / Gupshup) |
| R2 | **Raw phone reveal** means all further contact happens off-platform, which weakens later commission/subscription models | Decide: keep raw reveal, or move to call masking through a virtual number |
| R3 | **Business model** not decided (subscription vs featured listing vs per-lead fee) | Affects Lead, Featured and analytics design |
| R4 | Cloudinary credentials missing | Avatar and catalog image uploads fail until they are added |
| R5 | In-memory rate limiter | Not safe with multiple instances |
| R6 | ~~Document upload vs call verification~~ | Decided 2026-10-20: upload retired; call verification only. |
| R7 | SUSPENDED vs BLOCKED behave the same today | Decide whether BLOCKED should also cancel open leads |
| R8 | Review eligibility | Is a contact reveal enough, or does it need a completed job? |

## 12. Glossary

| Term | Meaning |
|---|---|
| **Karigar** | A skilled tradesperson, i.e. the Professional |
| **Contact Reveal** | A customer unlocking a professional's phone number (uses a credit) |
| **Lead** | A tracked record that a customer contacted a professional for a service |
| **Credit** | One of 4 daily allowances to reveal a *new* professional's number |
| **Pillar / money page** | SEO landing pages: `/{profession}` (pillar), `/{profession}/{city}` (money) |
| **Professional code** | Public unique ID like `PRF000003`, used in the profile URL |
