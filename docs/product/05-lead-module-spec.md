# Feature Spec — Lead Module (Phase 1.3 / 1.4)

Mini-PRD for the highest-priority gap. Covers PRD requirements LEAD-2, NOTIF-1 and NOTIF-2, plus the groundwork for LEAD-3.

## Problem

`ContactReveal` records that a number was shown, but no `Lead` row is ever created. Professionals' Leads pages stay empty, staff cannot measure demand, and notifications and reviews have nothing to hang off.

## Scope

**In scope:**
- Create a `Lead` when a contact reveal succeeds.
- Create a `NEW_LEAD` in-app notification for the professional.
- Wire the notification bell to real data.

**Out of scope:**
- Request Callback UI.
- Lead status lifecycle.
- SMS alerts.

These are all Phase 2.

## Behaviour

1. A customer clicks **Call Now** or **WhatsApp** on a profile. `requestContactRevealAction` runs as it does today.
2. When a **new** `ContactReveal` row is created (a credit is spent), then in the **same transaction**:
   - Create a `Lead`:
     - `customerId` = signed-in customer `User.id`
     - `professionalId`
     - `professionalServiceId` = the service the customer came from, if known (e.g. `?service=` on the profile), else the professional's first/primary service
     - `source` = `PROFILE` (later: `SEARCH`, taken from the referrer route)
     - `contactMethod` = `CALL_NOW` (WhatsApp counts as CALL_NOW for now)
   - Create a `Notification` for the professional's `userId`: `type: NEW_LEAD`, title "New customer enquiry", message "{customer name} viewed your number for {service}".
3. **A re-reveal of the same professional on the same IST day creates no new Lead.** It is the same intent, and no credit is spent.
4. If the Lead or Notification write fails, the reveal is rolled back so the two never go out of sync.

## Open decisions

| # | Question | Proposed default |
|---|---|---|
| D1 | `Lead.professionalServiceId` is required, but the profile reveal is not per-service | Make it nullable through a migration, **or** use the primary service. Recommend **nullable**, because it is more honest data |
| D2 | Separate `WHATSAPP` contact method? | Not now. Add an enum value later if analytics needs it |
| D3 | Same customer, same professional, a different day: new lead? | Yes, one lead per reveal-day |

## Notification bell

- Repository: `notification.repository.js` with `createNotification`, `listForUser(userId, { limit })`, `countUnread`, `markAllRead`.
- `DashboardHeader.jsx` replaces `initialNotifications = []` with server-fetched data. "Mark all as read" calls a server action.

## Acceptance criteria

- [ ] A first reveal of professional X by customer C today creates exactly 1 `ContactReveal`, 1 `Lead` and 1 `Notification`.
- [ ] A second reveal of X by C the same day creates nothing new.
- [ ] The reveal still respects the 4-credit limit, and a blocked reveal creates no Lead.
- [ ] The Lead appears in `/dashboard/professional/leads` for X and in `/dashboard/manage/leads`.
- [ ] X's bell shows 1 unread, and "Mark all as read" clears it.
- [ ] `docs/architecture/02-pending-work.md` §1 and §3 and `docs/workflows/03-lead-workflow.md` are updated.
