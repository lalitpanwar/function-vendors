# Feature Status Matrix

What exists today, module by module. Audited against the codebase on 2026-10-16. For the reasoning behind each gap, see [`../architecture/02-pending-work.md`](../architecture/02-pending-work.md).

Legend: ✅ done · 🟡 partial / blocked · ❌ not started

## By module

| Module | Schema | Backend (repo/service/action) | UI | Overall |
|---|---|---|---|---|
| Staff login (email/password) | ✅ | ✅ | ✅ | ✅ |
| Professional login (phone/OTP) | ✅ | ✅ (OTP not sent by SMS) | ✅ | 🟡 |
| Customer login (phone/OTP dialog) | ✅ | ✅ (OTP not sent by SMS) | ✅ | 🟡 |
| Roles & permissions (checked against live DB roles; page-level guards) | ✅ | ✅ | ✅ | ✅ |
| Users | ✅ | ✅ | ✅ | ✅ |
| Employees, managers, areas | ✅ | ✅ (termination blocked while professionals are assigned) | ✅ incl. reassign one professional or "Move all" from an employee | ✅ |
| Locations (state/city/locality) | ✅ | ✅ | ✅ | ✅ |
| Professions & services catalog | ✅ | ✅ | ✅ | 🟡 (image upload needs Cloudinary keys) |
| Professional onboarding (staff + self-service) | ✅ | ✅ | ✅ guided step-by-step setup for self-signup; staff quick-create (name + mobile) opens the new profile at the next step | ✅ |
| Incomplete vs pending | — | ✅ | ✅ "fill your profile" for the professional; Incomplete tab + Missing column for staff | ✅ |
| Professional status: suspend / block / unblock | ✅ | ✅ block from any status (spam), blocked can't get OTP, log in or edit | ✅ row menu + full-page "blocked" notice | ✅ |
| Activity log (who changed what on a profile) | ✅ `ProfessionalActivity` | ✅ every staff + self-service change | ✅ profile timeline + Activity Log page (`VIEW_ACTIVITY_LOG`) | ✅ |
| Professional side in Hindi (default) with हिंदी/EN toggle | — | ✅ cookie `hathodi_lang` | ✅ login + dashboard | ✅ |
| Call-based verification | ✅ | ✅ | ✅ | ✅ |
| ID documents | — | — | — | Removed on purpose — no Aadhaar/ID copies are stored; identity is verified on the audio/video call |
| Avatar upload | ✅ | ✅ | ✅ | ✅ (organised Cloudinary folders) |
| Marketplace SEO pages + search | ✅ | ✅ | ✅ | ✅ |
| Sitemap / robots | — | ✅ (sitemap revalidates hourly) | — | ✅ |
| Automatic SEO (title, meta, canonical, JSON-LD on every public page) | — | ✅ | — | ✅ |
| Blog, English + Hindi (Sanity CMS; off until a project id is set) | — | ✅ | — | ✅ |
| Blog author pages (English + Hindi), byline, Published / Last updated dates | — | ✅ | — | ✅ |
| Back-to-top button (whole site) | — | ✅ | — | ✅ |
| OTP is never shown on screen on a public site (secure code generator, hidden-deployment test flag) | — | ✅ | — | ✅ |
| SMS / OTP delivery (launch blocker, see 07-staged-launch.md) | — | ⛔ not built | — | ⛔ |
| Launch switch: hide the whole site from search engines until launch (`SITE_INDEXING`) | — | ✅ | — | ✅ |
| Production-safe seed (admin password from env, no demo users, never resets passwords) | — | ✅ | — | ✅ |
| Contact reveal + daily credits | ✅ | ✅ | ✅ | ✅ |
| Recommendations ("Recommended for you", "Recently viewed") | — (first-party cookie `hathodi_recent`, ids only) | ✅ from the visitor's own searches/views, no login/GPS | ✅ home + profile page, search box pre-filled with last city, "Clear history" | ✅ |
| My Contacts | ✅ | ✅ | ✅ | ✅ |
| Anti-scraping | — | ✅ (in-memory) | — | 🟡 |
| Abuse limits: OTP sends, office login lockout | — | ✅ (OTP per number/IP via DB; login in-memory) | ✅ messages | 🟡 move login limiter to Redis for multi-server |
| **Lead creation** | ✅ | ❌ | 🟡 lists only | ❌ |
| Lead status lifecycle | 🟡 only `CREATED` | ❌ | ❌ | ❌ |
| Notifications (staff → professional) | ✅ | ✅ | ✅ send dialog with templates, header bell, messages on overview | ✅ (no automatic "new lead" notification yet) |
| Reviews & ratings | ✅ | ✅ (only customers who revealed the contact) | ✅ profile section + staff moderation | ✅ |
| Gallery (photos of work) | ✅ | ✅ up to 12 photos, Cloudinary `…/gallery`, live immediately, staff can hide | ✅ add/remove on both dashboards; public profile shows 5 thumbnails + "View more" viewer | ✅ |
| Featured professionals | ✅ field | ❌ | ❌ | ❌ |
| Service availability toggle | ✅ field | ❌ | ❌ | ❌ |
| Analytics dashboard | — | ❌ | 🟡 basic stat cards | ❌ |

## Blockers outside the code

| Blocker | Affects | Owner |
|---|---|---|
| SMS gateway provider + credentials | All OTP logins, which are the security of the phone gate | Client / business |
| Cloudinary credentials in `.env` | Avatars, catalog images, gallery | Client / DevOps |
| Business-model decision (subscription / featured / per-lead) | Leads, featured listings, call masking | Client |
| Production hosting + Redis (for the rate limiter) | Anti-scraping at scale | DevOps |

## Known data-hygiene gaps

- `User.emailVerifiedAt` is never written (no email verification flow yet).

`phoneVerified` (set on OTP login), `registrationSource` (`ADMIN` / `SELF`) and `Employee.lastLoginAt` are now written, and existing rows were backfilled by migration `20261017090000_backfill_user_registration_data`.

## Other known gaps

- Server error messages are English even when the professional's UI is in Hindi.
- No "report this profile" button for customers.

## Demo data

`prisma/seeds/demo/demo-professionals.js` adds ~20 ACTIVE demo professionals (phones `90000000xx`) for testing the marketplace; run it with `--clean` to remove them (and any test accounts on that prefix).
