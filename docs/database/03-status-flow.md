## ProfessionalStatus

**Meaning of each status:**

- `PENDING` — profile submitted, waiting for a Verifier to review it. Not visible to customers yet.
- `ACTIVE` — verified and live. Customers can find and book this professional.
- `REJECTED` — the Verifier declined the profile at the PENDING stage (bad/incomplete info, failed checks, etc). **Terminal** — there's no UI to move a REJECTED profile forward; staff would create a fresh profile if the person re-applies.
- `SUSPENDED` — a **temporary, reversible** restriction on an already-approved professional. Use this when the issue is likely to resolve — e.g. a complaint under investigation, the professional asked for a break, docs need re-checking. Expected to end in "Reactivate".
- `BLOCKED` — a **more serious** restriction on an already-approved professional, for things you don't expect to reverse — fraud, repeated policy violations, fake profile, safety complaints. Staff *can* still manually reactivate a BLOCKED profile (nothing in the schema prevents it), but the label signals "this needs a deliberate decision to undo," unlike SUSPENDED which is routine.

**Important:** as of now, SUSPENDED and BLOCKED are **not functionally different** anywhere in the codebase — both are just status labels shown in the admin panel. Neither currently hides a professional from a public/customer-facing listing (that surface doesn't exist yet), and no other logic branches on which of the two it is. The distinction today is purely about *staff intent and communication* (how you explain the action to the professional or in internal notes), not enforced behavior. If/when a public professional-search page is built, that's the natural place to also decide whether the two should behave differently (e.g. BLOCKED could additionally cancel their active leads, revoke re-application, etc).

**Flow:**

```
PENDING
  │
  ├─ approved ──────────────► ACTIVE ◄──────┐
  │                             │  ▲         │
  └─ rejected ──► REJECTED      │  │         │
     (terminal)                 ▼  │         │
                            SUSPENDED ◄──► BLOCKED
```

- `PENDING → ACTIVE | REJECTED`: one-time decision, made via the Verification wizard step (`verify-professional.service.js`). Requires a remark.
- `ACTIVE ⇄ SUSPENDED ⇄ BLOCKED` (any → any of the other two): ongoing, repeatable status management from the Professionals list page's row actions (`update-professional-status.service.js`). No remark required, no PENDING/REJECTED involvement.


## Lead

CREATED


## Document

PENDING

↓

VERIFIED

↓

REJECTED

## EmployeeStatus

ACTIVE

↓

ON_LEAVE / SUSPENDED

↓

TERMINATED (removes the staff role grant; User/Employee record is kept, never deleted)