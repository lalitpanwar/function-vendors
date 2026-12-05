# Roadmap

Phased plan from the current state to public launch and beyond. It replaces the sprint outline in [`../api/01-api-roadmap.md`](../api/01-api-roadmap.md). Sprints 1–4 of that outline (Authentication, Employee, Professional, Public) are done.

Phases are ordered by dependency, not by calendar. Each phase lists its exit criteria.

---

## Phase 0 — Foundation ✅ done

Auth (staff/professional/customer), RBAC, employees, master data, professional onboarding and call verification, the SEO marketplace, contact reveal with daily credits, My Contacts and anti-scraping.

## Phase 1 — Launch blockers (P0)

| # | Item | PRD ref | Depends on |
|---|---|---|---|
| 1.1 | Integrate an SMS gateway for OTP. Remove the on-screen OTP code | AUTH-5 | Provider account |
| 1.2 | Add Cloudinary credentials and smoke-test every upload | PRO-8 | Credentials |
| 1.3 | **Lead creation on contact reveal** (`CALL_NOW`, `source: PROFILE`) | LEAD-2 | — |
| 1.4 | ~~Notification backend~~ ✅ (staff → professional messages). Still to do: automatic "New lead" notification | NOTIF-1, NOTIF-2 | 1.3 |
| 1.5 | ✅ Write `phoneVerified`, `registrationSource`, `lastLoginAt` | AUTH-8 | — |
| 1.6 | ✅ Block employee termination while professionals are assigned | EMP-5 | — |
| 1.7 | ✅ Commit the uncommitted work | — | — |
| 1.8 | Host the app in the same region as the database (Neon `ap-southeast-1`); paid Neon plan so it doesn't sleep | — | Hosting account |

**Exit criteria:** a real customer gets a real SMS OTP, unlocks a number, and the professional sees the lead and a notification in their dashboard.

## Phase 2 — Trust and engagement (P1)

| # | Item | PRD ref |
|---|---|---|
| 2.1 | Request Callback flow (`CALLBACK` leads) | MKT-13, LEAD-3 |
| 2.2 | Lead status lifecycle (e.g. CREATED → CONTACTED → CONVERTED / LOST) + professional can update it | LEAD-4 |
| 2.3 | ✅ Reviews & ratings with moderation; recalculate averages | REV-1..4 |
| 2.4 | ✅ Portfolio gallery (max 12) | PRO-10 |
| 2.5 | SMS/WhatsApp alert to the professional on a new lead | NOTIF-4 |
| 2.6 | Admin lead dashboard with filters | A-4 |
| 2.7 | ✅ Permission-gate read pages; add new permissions (`VIEW_ACTIVITY_LOG`) | RBAC-5, RBAC-6 |
| 2.8 | Move the rate limiter to Redis/Upstash | MKT-14 |

**Exit criteria:** profiles show ratings and gallery, and both professionals and admins can track every lead to an outcome.

## Phase 3 — Monetisation and growth (P2)

| # | Item | PRD ref |
|---|---|---|
| 3.1 | Featured professionals (admin control + search ranking + `FEATURED` lead source) | PRO-12 |
| 3.2 | Decide on and possibly build call masking (virtual numbers) | PRD R2 |
| 3.3 | Subscription / per-lead billing for professionals | PRD R3 |
| 3.4 | Analytics dashboard (leads per city/profession, conversion funnel) | — |
| 3.5 | ✅ Hindi UI for professionals (server messages still English) | NFR |
| 3.6 | Per-service availability toggle | PRO-11 |
