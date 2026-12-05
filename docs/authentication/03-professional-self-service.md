# Professional Self-Service (phone + OTP)

## Signup and login are the same flow

`/login/professional` — enter a phone number, get a 6-digit OTP, verify it. There's no separate "create account" screen: `authenticateProfessionalUser` (`src/services/auth/professional-login.service.js`) looks the phone up after the OTP checks out — if the `User` doesn't exist yet, it's created on the spot (`createProfessionalAccount({ phone }, null)`, reusing the exact same service the staff-created flow uses, just with `createdByEmployeeId: null` and no `name` yet) and immediately signed in. Returning professionals just log in as normal.

**OTP is faked for now — there's no SMS gateway wired up.** `src/services/auth/otp.service.js`'s `generateOtp()` returns the plain code alongside the usual response, and the login form (`src/components/auth/professional-login-form.jsx`) displays it directly and auto-fills the OTP input. The `Otp` table itself is real (hashed code, 5-minute expiry, attempt counting, `purpose: "LOGIN"`) — only the "sending" step is stubbed. Swap `generateOtp`'s return value for an actual SMS call whenever a gateway exists; nothing else needs to change, since verification (`verifyOtp`) already checks the real stored/hashed code regardless of how it reached the user.

## The dashboard (`/dashboard/professional/overview`)

A brand-new professional lands on an onboarding wizard (`OnboardingWizard.jsx`) — five steps: **Profile** (photo, name/bio/experience — phone is read-only, it's their login identity), **Address**, **Professions & Services**, **Service Areas**, **Documents**. Same unlock-as-you-go stepper pattern as the staff wizard (`ProfessionalStepsForm.jsx`) — each step unlocks the next on save, already-complete steps stay reachable. The header banner also carries `AvatarUpload` (same shared component staff use) and a profile-completion bar (`N/5`, driven by the same five completeness checks as the stepper). `AvatarUpload` appears a second time, front and center, inside the Profile step itself (`OwnProfileForm.jsx`) — the header one is easy to miss on first visit, so the step form leads with it instead of burying it after the name field. Both point at the same `revalidatePath`, so either one keeps the other in sync.

**Documents is not an inline step — it lives on its own page** (`/dashboard/professional/documents`). Clicking that tab in the wizard navigates there via `router.push` instead of rendering content inline. It is **not** forced — a professional with everything else done but no documents yet lands back on the dashboard (not auto-redirected), sees a dismissible reminder banner, and can freely re-open any of the Profile/Address/Professions/Service Areas tabs to keep editing. Documents pending never blocks anything else; `unlockedUpTo` already includes every completed step regardless of whether Documents itself is done.

**Status stays `PENDING`** the entire time (schema default) — nothing in this self-service flow can change it. Only staff, via `/dashboard/manage/professionals/[id]`'s Verification step (`VERIFY_PROFESSIONALS` permission), can move it to `ACTIVE`/`REJECTED`. If rejected, the remark shows on the dashboard so they know what to fix.

A live preview (`PublicProfilePreview` — extracted from the staff Verification panel, now shared by both) sits alongside the wizard, reflecting whatever's been saved so far — "how customers will see you" once approved.

## Full profile view (`/dashboard/professional/profile`)

Read-only summary — the same `PublicProfilePreview` (customer view) plus two extra cards: account details (phone, email, experience, status) and verification-document status (Aadhaar front/back, each showing Pending Review / Verified / Rejected / Not uploaded). Linked from the dashboard header ("View My Profile") and from the sidebar nav ("My Profile"). Its own "Edit Profile" button goes back to `/dashboard/professional/overview` — this page itself has no forms, it's purely for reviewing what's already saved.

## Reused, not rebuilt

The four write-path components (`AddressForm`, `ProfessionsServicesForm`, `ServiceAreasForm`) are the *exact same* components the staff side uses — no fork. Each now takes an optional `action`/`professionsAction`/`servicesAction` prop that defaults to the staff action; the self-service pages pass a different one:

```
AddressForm  →  action={updateOwnProfessionalAddressAction}   (default: updateProfessionalAddressAction)
```

The self-service actions (`src/actions/professional/update-own-*.action.js`) call the *identical* underlying service functions as the staff ones (`updateProfessionalAddress`, etc.) — only the authorization at the top differs:

- Staff actions: `requirePermission("MANAGE_PROFESSIONALS")` (`src/lib/rbac.js`) — can edit anyone's record.
- Self-service actions: `requireOwnProfessional(professionalId)` (`src/lib/own-professional.js`) — looks up the signed-in user's own Professional record and refuses unless the id matches. No Permission table involved; ownership, not role, is the gate.

## Documents (`/dashboard/professional/documents`)

**Only Aadhaar (front + back) is required — it's the only document type on this page.** It alone covers both identity and address verification, so the multi-type catalog (Voter ID, PAN, GST, trade certificate, police verification, other) that the `DocumentType` enum still defines is unused here entirely; `DocumentsStepper.jsx` is a single screen, not a multi-step wizard — two upload slots (Front/Back) side by side, no step counter, no skip button (there's nothing else to skip to). `src/lib/document-requirements.js`'s `REQUIRED_DOCUMENT_TYPES`/`hasRequiredDocuments()` stayed the single source of truth for "is verification actually ready" — client-safe, imported by the dashboard page, `OnboardingWizard`, and `DocumentsStepper` alike — it just now only ever evaluates the two Aadhaar codes. (The Prisma enum wasn't trimmed — removing enum values needs recreating the type, non-trivial for zero functional benefit since the UI simply doesn't expose the others.)

Already-uploaded slots show the image inline plus a "View" link (opens the Cloudinary URL directly) and a "Replace" button. Once both sides are up, the page shows the completion screen with a "Review / Replace" button to go back and swap either photo.

**Reaching the end only shows "Documents Submitted" if Aadhaar is actually both-sides uploaded** (`hasRequiredDocuments`) — not just because every step was clicked through. If Aadhaar is still missing, the end-of-flow screen instead says "*Aadhaar Card still needed*" with a button that jumps straight back to it. This was a real bug caught in testing: clicking Skip through every step without uploading anything used to show the success screen regardless — verified the fix by clicking Skip-Skip-Skip through all 7 steps and confirming "Documents Submitted" does *not* appear, then adding a real Aadhaar front+back and confirming it *does*.

`ProfessionalDocument` is one row per `(professionalId, documentType)` — re-uploading a type replaces the file and resets it to `PENDING` (`upsertDocument` in the repository). Upload goes through the same `uploadImageBuffer` (`src/lib/cloudinary.js`) the catalog-image feature uses, images only (JPEG/PNG/WebP, 5MB max) — no PDF support yet, since Cloudinary's image endpoint (`resource_type: "image"`) doesn't handle raw PDFs.

**Still blocked on Cloudinary credentials** (same as catalog images and avatars) — `.env` doesn't have them yet, so uploads fail gracefully with a toast ("Upload failed. Please try again.") until that's added.

**The dashboard's "Pending" message, the reminder banner, and the profile-completion bar are all data-driven off `hasRequiredDocuments`, not UI navigation state.** Visiting the documents page and clicking through doesn't change anything by itself — only a real Aadhaar front+back in the database flips the "your documents are under review... 1–2 working days" message on and hides the reminder banner.

## What's still a placeholder

Nothing — `/dashboard/professional/leads` and `/dashboard/professional/documents` are both real pages now. What's still missing is upstream of this: nothing yet *creates* a `Lead` (see `docs/architecture/03-marketplace-and-customer.md`), so this page's own list stays empty in practice until that's built.

## Login/signup copy

Since one flow both signs up and logs in, nothing calls it just "Login" — the entry points read "Professional Sign Up / Login" (`/login` chooser and the `/login/professional` page heading), with a supporting line under the phone field: *"no account yet? We'll create one automatically."* The OTP-step button copy ("Send OTP" → "Verify & Continue") was deliberately left neutral — it never had to pick a side.
