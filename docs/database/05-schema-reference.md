# Schema Reference

Full, as-built map of `prisma/schema.prisma` (schema is split across `prisma/models/**/*.prisma` — Prisma 7 reads every `.prisma` file in the folder automatically, no manual imports). This file is meant to answer "what fields/relations does X have" at a glance — for *why* things are shaped this way, see [`02-business-rules.md`](./02-business-rules.md) and the root [`README.md`](../../README.md).

A visual ER diagram already auto-regenerates on every `npx prisma generate` at [`prisma/ERD.svg`](../../prisma/ERD.svg) (via the `erd` generator in `schema.prisma`) — this doc is the text-searchable companion to that picture.

## Folder → domain map

```
prisma/models/
  auth/          User, Role, Permission, UserRole, RolePermission
  employee/      Employee, EmployeeStatus (enum)
  professional/  Professional + its child tables (address, documents, gallery, reviews, service areas)
  mappings/      Many-to-many join tables (EmployeeArea, ProfessionalProfession, ProfessionalService)
  master/        Shared reference/location data (State, City, Locality, Profession, ProfessionService)
  lead/          Lead (a customer's contact request to a professional)
  notification/  Notification
  otp/           Otp
  enums/         Every enum not owned by a single domain folder above
```

## Contents

- [Auth & access](#auth--access)
- [Staff](#staff)
- [Professional](#professional)
- [Location & catalog (master data)](#location--catalog-master-data)
- [Lead](#lead)
- [Notification](#notification)
- [OTP](#otp)
- [All enums](#all-enums)

---

## Auth & access

### `User` — one identity per person, permanent, never deleted

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `name` | String? | |
| `avatarUrl` / `avatarPublicId` | String? | Cloudinary-style pair |
| `phone` | String | `@unique`, login identifier for professional/OTP flow |
| `phoneVerified` | Boolean | default `false` |
| `email` | String? | `@unique` (nullable-unique — multiple `NULL`s allowed) |
| `emailVerifiedAt` | DateTime? | |
| `passwordHash` | String? | null for phone/OTP-only accounts |
| `isActive` | Boolean | default `true`. **For Employees this is a derived/synced field, not a separate control** — see [`README.md`](../../README.md#employee-status-identity-vs-role-vs-employment-record) |
| `registrationSource` | `RegistrationSource?` | ADMIN / SELF / IMPORT / API |

**Relations:** `employee Employee?` (1:1) · `professional Professional?` (1:1) · `roles UserRole[]` · `customerLeads Lead[]` (as the customer) · `notifications Notification[]` · `professionalReviews ProfessionalReview[]` (reviews this user wrote as a customer)
**Indexes:** `isActive`, `phoneVerified`

### `Role` — the set of grantable roles (staff + professional + customer)

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `code` | String | `@unique` — e.g. `SUPER_ADMIN`, `ADMIN`, `EXECUTIVE`, `VERIFIER`, `PROFESSIONAL`, `CUSTOMER` |
| `displayName` | String | |
| `description` | String? | |
| `sortOrder` | Int | default `0` |
| `isActive` | Boolean | default `true` |

**Relations:** `permissions RolePermission[]` · `users UserRole[]`
**Indexes:** `isActive`

### `Permission` — granular capability catalog (not yet wired into route guards; guards currently check role codes directly)

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `code` | String | `@unique` |
| `displayName` / `description` | String / String? | |
| `sortOrder` | Int | default `0` |
| `isActive` | Boolean | default `true` |

**Relations:** `roles RolePermission[]`
**Indexes:** `isActive`

### `UserRole` — join table, one row per (user, role) grant

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `userId` / `roleId` | String | FKs, both `onDelete: Cascade` |

**Unique:** `[userId, roleId]` (can't double-grant the same role) · **Indexes:** `userId`, `roleId`

### `RolePermission` — join table, one row per (role, permission) grant

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `roleId` / `permissionId` | String | FKs, both `onDelete: Cascade` |

**Unique:** `[roleId, permissionId]`

---

## Staff

### `Employee` — employment record, 1:1 with `User`, never deleted (see `EmployeeStatus` below)

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `userId` | String | `@unique` — 1:1 with `User`, no multi-stint history (rehire overwrites `employeeCode`/`joiningDate`) |
| `employeeCode` | String | `@unique`, auto-generated `EMP0001`, `EMP0002`, ... |
| `joiningDate` | DateTime | |
| `lastLoginAt` | DateTime? | |
| `status` | `EmployeeStatus` | default `ACTIVE` — the one control point for staff access, see below |
| `managerId` | String? | self-referential FK |

**Relations:** `user User` (Cascade) · `manager Employee?` / `teamMembers Employee[]` (self-relation `"EmployeeManager"`) · `assignedAreas EmployeeArea[]` · `assignedProfessionals Professional[]` (`"ProfessionalAssignedTo"`) · `createdProfessionals Professional[]` (`"ProfessionalCreatedBy"`) · `verifiedProfessionals Professional[]` (`"ProfessionalVerifiedBy"`)
**Indexes:** `status`, `managerId`

**`EmployeeStatus` enum:** `ACTIVE` · `ON_LEAVE` · `SUSPENDED` · `TERMINATED` — only `TERMINATED` removes the staff `UserRole` grant (via `deleteUserRolesByCode`); `User`/`Employee` rows are never deleted. `Employee.status` changes also sync `User.isActive`. Full rationale: [`README.md`](../../README.md#employee-status-identity-vs-role-vs-employment-record).

---

## Professional

### `Professional` — one public profile per user, moderated by staff before going live

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `userId` | String | `@unique` — 1:1 with `User` |
| `bio` | String? | |
| `experience` | Int? | years |
| `profileImageKey` | String? | Cloudinary-style key, never a raw URL (see [`04-naming-conventions.md`](./04-naming-conventions.md)) |
| `status` | `ProfessionalStatus` | default `PENDING` |
| `verificationRemarks` | String? | staff's notes when approving or rejecting (renamed from `approvalRemarks`/`reviewRemarks` — "review" collided with `ProfessionalReview`, the customer star-rating model) |
| `averageRating` | Float | default `0`, denormalized from `ProfessionalReview` |
| `totalReviews` | Int | default `0`, denormalized |
| `isFeatured` | Boolean | default `false` |
| `createdByEmployeeId` | String? | which staff member created this profile |
| `assignedEmployeeId` | String? | which staff member currently owns this profile |
| `verifiedByEmployeeId` | String? | which staff member approved/rejected it (must be `Employee`, not `User` — every verifying role, including `SUPER_ADMIN`, always has an `Employee` record) |
| `verifiedAt` / `publishedAt` | DateTime? | |

**Relations:** `user User` (Cascade) · `createdByEmployee` / `assignedEmployee` / `verifiedBy` → all `Employee?` · `address ProfessionalAddress?` (1:1) · `documents ProfessionalDocument[]` · `gallery ProfessionalGallery[]` · `professions ProfessionalProfession[]` · `services ProfessionalService[]` · `serviceAreas ProfessionalServiceArea[]` · `reviews ProfessionalReview[]` · `leads Lead[]`
**Indexes:** `status`, `publishedAt`, `isFeatured`, `createdByEmployeeId`, `assignedEmployeeId`, `verifiedByEmployeeId`

**`ProfessionalStatus` enum:** `PENDING` → `ACTIVE` (approved) or `REJECTED` (rejected at first verification, never went live) → once `ACTIVE`, can move to `SUSPENDED` (temporary) or `BLOCKED` (permanent, for violations). `REJECTED` is a genuinely never-active outcome, so it's the one status in this enum where hard-delete would be defensible later — everything past `ACTIVE` should stay a status change, per the delete-safety rule in [`README.md`](../../README.md).

### `ProfessionalAddress` — one address per professional (1:1, not a list)

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `professionalId` | String | `@unique` — enforces 1:1 |
| `stateId` / `cityId` | String | FKs, required |
| `localityId` | String? | FK, optional |
| `addressLine1` | String | required |
| `addressLine2` / `landmark` | String? | |
| `pincode` | String | |
| `latitude` / `longitude` | Decimal? | |

**Relations:** `professional Professional` (Cascade) · `state State` · `city City` · `locality Locality?`

### `ProfessionalDocument` — KYC-style documents, one row per document type

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `professionalId` | String | FK, Cascade |
| `documentType` | `DocumentType` | AADHAR_FRONT / AADHAR_BACK / VOTER_ID / PAN / GST / CERTIFICATE / POLICE_VERIFICATION / OTHER |
| `fileKey` | String | Cloudinary-style key |
| `documentNumber` | String? | |
| `status` | `DocumentStatus` | default `PENDING` (→ `VERIFIED` / `REJECTED`) |
| `verificationRemarks` | String? | |
| `verifiedAt` | DateTime? | |

**Unique:** `[professionalId, documentType]` (one row per document type — e.g. only one PAN) · **Indexes:** `status`, `professionalId`

### `ProfessionalGallery` — portfolio photos/videos, max 10 per [`02-business-rules.md`](./02-business-rules.md) (not yet enforced in a DB constraint — application-level rule)

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `professionalId` | String | FK, Cascade |
| `mediaType` | `MediaType` | IMAGE / VIDEO |
| `fileUrl` | String | |
| `thumbnailUrl` | String? | |
| `title` / `description` | String? | |
| `sortOrder` | Int | default `0` |
| `isFeatured` / `isActive` | Boolean | default `false` / `true` |

**Indexes:** `professionalId`, `isFeatured`, `isActive`

### `ProfessionalReview` — customer's star rating + text on a professional (unrelated to staff "review/verify" workflow above, despite the similar name)

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `professionalId` / `userId` | String | FKs, both Cascade |
| `rating` | Int | |
| `review` | String? | |
| `isApproved` | Boolean | default `false` — moderation gate before it counts toward `averageRating`/`totalReviews` |

**Unique:** `[professionalId, userId]` (one review per customer per professional)

### `ProfessionalServiceArea` — which localities/cities a professional serves

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `professionalId` | String | FK, Cascade |
| `stateId` / `cityId` | String | FKs, required |
| `localityId` | String? | FK, optional — null + `coversEntireCity: true` means city-wide |
| `coversEntireCity` | Boolean | default `false` |
| `isActive` | Boolean | default `true` |

**Unique:** `[professionalId, stateId, cityId, localityId]`

### `ProfessionalProfession` — which professions (trades) a professional practices

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `professionalId` / `professionId` | String | FKs (no `onDelete` set — defaults to `Restrict`, so a `Profession` in use can't be deleted out from under a professional) |
| `experience` | Int? | years in this specific profession |
| `isPrimary` | Boolean | default `false` |

**Unique:** `[professionalId, professionId]`

### `ProfessionalService` — which catalog services a professional offers, with their own price

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `professionalId` / `serviceId` | String | FKs, both Cascade |
| `price` | Decimal? | `@db.Decimal(10, 2)` |
| `isAvailable` | Boolean | default `true` |

**Relations:** `leads Lead[]` (a Lead is always against one specific `ProfessionalService`)
**Unique:** `[professionalId, serviceId]` · **Indexes:** `professionalId`, `serviceId`, `isAvailable`

---

## Location & catalog (master data)

Standard 3-level location hierarchy (`State → City → Locality`) plus a 2-level service catalog (`Profession → ProfessionService`). All four are reused across `Employee` (coverage areas), `Professional` (address + service areas), and each other.

### `State`
`id`, `name`, `slug` (`@unique`), `code?` (`@unique`), `isActive`. → `cities City[]`, `employeeAreas`, `addresses`, `professionalServiceAreas`. Index: `name`.

### `City`
`id`, `stateId` (FK, Cascade), `name`, `slug`, `isActive`. → `localities Locality[]`, `employeeAreas`, `addresses`, `professionalServiceAreas`. Unique: `[stateId, slug]`. Indexes: `stateId`, `isActive`.

### `Locality`
`id`, `cityId` (FK, Cascade), `name`, `slug`, `pincode?`, `isActive`. → `employeeAreas`, `addresses`, `professionalServiceAreas`. Unique: `[cityId, slug]`. Indexes: `cityId`, `pincode`, `isActive`.

### `Profession` — the trade/craft (e.g. "Electrician")
`id`, `name` (`@unique`), `slug` (`@unique`), `isActive`. → `professionServices ProfessionService[]`, `professionalProfessions ProfessionalProfession[]`.

### `ProfessionService` — a specific sellable service under a profession (e.g. "Fan installation" under Electrician)
`id`, `professionId` (FK, Cascade), `name`, `slug`, `description?`, `image?`, `isActive`. → `professionals ProfessionalService[]`. Unique: `[professionId, slug]`.

---

## Lead

### `Lead` — a customer's contact request to a professional for one specific service

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `customerId` | String | FK → `User`, Cascade, relation name `"CustomerLeads"` |
| `professionalId` | String | FK → `Professional`, Cascade |
| `professionalServiceId` | String | FK → `ProfessionalService` (no cascade — `Restrict` default) |
| `source` | `LeadSource` | default `PROFILE` — PROFILE / SEARCH / FEATURED / ADVERTISEMENT / DIRECT |
| `contactMethod` | `LeadContactMethod` | CALL_NOW / CALLBACK, required |
| `status` | `LeadStatus` | default `CREATED` — **only value in the enum today**, no lifecycle wired up yet |

**Indexes:** `customerId`, `professionalId`, `professionalServiceId`, `status`, `source`, `contactMethod`, `createdAt`

---

## Notification

### `Notification` — per-user alert (in-app)

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `userId` | String | FK, Cascade |
| `type` | `NotificationType` | NEW_LEAD / DOCUMENT_APPROVED / DOCUMENT_REJECTED / REVIEW_RECEIVED / SYSTEM |
| `title` / `message` | String | |
| `isRead` | Boolean | default `false` |
| `readAt` | DateTime? | |

**Indexes:** `userId`, `isRead`, `type`, `createdAt`

---

## OTP

### `Otp` — phone verification codes (login, registration, lead contact, etc.), not tied to a `User` row (works pre-signup)

| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `phone` | String | not a FK — OTP can be requested before a `User` exists |
| `otpHash` | String | hashed, never stored plain |
| `purpose` | `OtpPurpose` | LOGIN / REGISTER / LEAD / FORGOT_PASSWORD / CHANGE_PHONE / DELETE_ACCOUNT |
| `attempts` | Int | default `0` |
| `resendCount` | Int | default `0` |
| `expiresAt` | DateTime | required |
| `usedAt` / `verifiedAt` | DateTime? | |
| `ipAddress` / `userAgent` | String? | abuse tracking |

**Indexes:** `phone`, `purpose`, `expiresAt`

---

## All enums

| Enum | Values | Owning model(s) |
|---|---|---|
| `RegistrationSource` | ADMIN, SELF, IMPORT, API | `User` |
| `EmployeeStatus` | ACTIVE, ON_LEAVE, SUSPENDED, TERMINATED | `Employee` |
| `ProfessionalStatus` | PENDING, ACTIVE, REJECTED, SUSPENDED, BLOCKED | `Professional` |
| `DocumentType` | AADHAR_FRONT, AADHAR_BACK, VOTER_ID, PAN, GST, CERTIFICATE, POLICE_VERIFICATION, OTHER | `ProfessionalDocument` |
| `DocumentStatus` | PENDING, VERIFIED, REJECTED | `ProfessionalDocument` |
| `MediaType` | IMAGE, VIDEO | `ProfessionalGallery` |
| `LeadSource` | PROFILE, SEARCH, FEATURED, ADVERTISEMENT, DIRECT | `Lead` |
| `LeadContactMethod` | CALL_NOW, CALLBACK | `Lead` |
| `LeadStatus` | CREATED | `Lead` |
| `NotificationType` | NEW_LEAD, DOCUMENT_APPROVED, DOCUMENT_REJECTED, REVIEW_RECEIVED, SYSTEM | `Notification` |
| `OtpPurpose` | LOGIN, REGISTER, LEAD, FORGOT_PASSWORD, CHANGE_PHONE, DELETE_ACCOUNT | `Otp` |

---

## Keeping this doc honest

Schema changes fast; this file doesn't auto-update. Whenever a `.prisma` file under `prisma/models/` changes shape (new field, renamed relation, new enum value), update the matching section here in the same change — otherwise this becomes exactly the kind of stale doc it was written to replace.
