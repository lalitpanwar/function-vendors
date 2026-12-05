# User Stories and Acceptance Criteria

Companion to the [PRD](./01-prd.md). Story IDs map to PRD requirement IDs where possible.
Status: ✅ built · 🟡 partial · ❌ not built.

---

## Customer

### C-1 Find professionals near me ✅ (MKT-2, MKT-3)
**As a** customer, **I want to** browse "Plumbers in Ghaziabad" or "Plumbers in Nandgram" **so that** I see only people who serve my area.

- Given I open `/plumber/ghaziabad`, I see ACTIVE plumbers whose service area includes Ghaziabad (a locality in it or the whole city).
- Given a locality has fewer than 3 professionals, the page still loads but is `noindex,follow`.
- SUSPENDED, BLOCKED, PENDING and REJECTED professionals never appear.

### C-2 View a professional's profile ✅ (MKT-4)
**As a** customer, **I want to** see a professional's services, prices, experience and service areas **so that** I can decide whether to contact them.

- The profile URL is `/professionals/{name-slug}-{code}`. A stale name in the slug 301-redirects to the canonical one.
- The phone number is **not** in the page source.

### C-3 Unlock a phone number ✅ (MKT-8, MKT-9, AUTH-3)
**As a** customer, **I want to** tap "Call Now" or "WhatsApp" **so that** I can talk to the professional.

- If I'm not logged in, a dialog asks for my phone and an OTP, and asks for my name only if I'm new.
- After verification, the number appears in a confirmation dialog with working Call/WhatsApp buttons.
- Each IST day I can unlock 4 *different* professionals. Unlocking the same one again that day is free.
- A 5th new unlock shows: "Your daily credits are over. Wait for next day."
- A phone number already registered as Staff or Professional is refused.

### C-4 See who I contacted ✅ (MKT-10)
**As a** customer, **I want** a history of the professionals I contacted **so that** I can reach them again.

- `/my-contacts` shows the total contacted, today's credits used/remaining, and one card per professional.

### C-5 Request a callback ❌ (MKT-13, LEAD-3)
**As a** customer, **I want to** leave my number and ask for a callback **so that** I don't have to call right now.

- "Request Callback" uses the same OTP gate and creates a Lead with `contactMethod = CALLBACK`.
- The professional is notified and sees the lead with my name and number.
- It counts against the same daily credit pool (to be confirmed, see PRD R3).

### C-6 Rate and review a professional ❌ (REV-1..4)
**As a** customer, **I want to** rate a professional I contacted **so that** other customers can trust them.

- I can review only professionals I have a Lead (or reveal) with. Exactly one review per professional, editable.
- A 1–5 star rating is required and the text is optional.
- My review appears publicly after staff approve it, and the professional's average rating updates.

---

## Professional (Karigar)

### P-1 Sign up with only my phone ✅ (AUTH-2)
**As a** professional, **I want to** sign up with only my mobile number and an OTP **so that** I don't need an email or password.

- One screen does both "sign up" and "login". A new number creates an account automatically.
- *Blocked on:* a real SMS gateway (AUTH-5).

### P-2 Complete my profile ✅ (PRO-2)
**As a** professional, **I want** a step-by-step wizard **so that** I know what to fill in.

- Steps: Profile (photo, name, bio, experience), Address, Professions & Services (with price), Service Areas.
- Each completed step unlocks the next. Completed steps stay editable.
- A live preview shows how customers will see me.
- A status banner shows: pending (call verification coming), approved, rejected (with the remark), or suspended/blocked.

### P-3 Get verified ✅ (PRO-5, PRO-6)
**As a** professional, **I want to** be verified quickly over a call **so that** my profile goes live.

- A Verifier calls me (video or audio). On approval my status becomes ACTIVE and I'm on the marketplace.
- On rejection I see the Verifier's remark.

### P-4 Receive leads ❌ (LEAD-2, NOTIF-2)
**As a** professional, **I want to** know whenever a customer unlocks my number or asks for a callback **so that** I can follow up.

- A new Lead appears in `/dashboard/professional/leads` with the customer name, phone, service, method and time.
- The notification bell shows an unread "New lead" item.
- (P1) I also get an SMS/WhatsApp alert.

### P-5 Show my past work ❌ (PRO-10)
**As a** professional, **I want to** upload photos of my work **so that** customers trust me.

- I can upload up to 10 images and reorder them, and the gallery shows on my public profile.

---

## Executive

### E-1 Onboard a professional in the field ✅ (PRO-1)
**As an** executive, **I want to** create a professional's profile on their behalf **so that** non-tech-savvy karigars get listed.

- I create the profile with phone + details. It is recorded as `createdByEmployee = me` and starts as PENDING.
- The professional can later log in with that phone through OTP and continue.

### E-2 Moderate live professionals ✅ (PRO-7)
**As an** executive, **I want to** suspend, block or reactivate a live professional **so that** complaints can be handled.

- This is available only with `MANAGE_PROFESSIONAL_STATUS` and only on already-verified profiles.

---

## Verifier

### V-1 Verify over a call ✅ (PRO-5)
**As a** verifier, **I want to** record how I verified a professional **so that** approvals are auditable.

- I pick VIDEO or AUDIO.
- To approve after VIDEO, I must select the ID shown on camera (Aadhaar / Voter ID / Driving Licence).
- To approve after AUDIO, I must tick "name & address confirmed".
- A remark is always required. `verifiedBy` and `verifiedAt` are stored.

---

## Admin / Super Admin

### A-1 Manage staff ✅ (EMP-1..4)
- Create employees with a role, assign managers and coverage areas, and change status (including bulk changes).
- ❌ (EMP-5) Terminating an employee who still has assigned professionals is **blocked** with a message listing them. The admin must reassign them first.

### A-2 Manage roles and permissions ✅ (RBAC-3) — Super Admin only
- Create roles and toggle permissions. Changes apply immediately. Super Admin cannot be edited or deactivated.

### A-3 Manage catalog and locations ✅ (MST-*)
- Add professions and services (with an image), and add localities to cities.

### A-4 Monitor leads ❌ (LEAD-4)
**As an** admin, **I want to** see all leads with filters (city, profession, professional, date, method) **so that** I can track marketplace demand.

### A-5 Moderate reviews ❌ (REV-3)
**As an** admin, **I want to** approve or hide reviews **so that** fake or abusive reviews don't go public.

### A-6 Feature a professional ❌ (PRO-12)
**As an** admin, **I want to** mark a professional as featured **so that** they rank first in search (a future paid product).
