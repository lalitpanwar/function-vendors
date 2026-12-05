# Hathodi — Project Guide (start here)

A one-page refresher: **who uses Hathodi, what each person can do, and what every screen does.**
For detail, follow the links at the bottom.

---

## 1. The idea in one line

Customers find **verified local professionals** (electricians, plumbers, carpenters, painters…) and call them directly. Hathodi staff **check every professional on a call** before the profile goes live.

## 2. The big picture

```mermaid
flowchart LR
    subgraph SUPPLY["Getting professionals live"]
        P1["Professional signs up<br/>(mobile + OTP)"] --> P2["Fills profile:<br/>name · address · work & prices · areas"]
        E1["Executive adds a professional<br/>from the staff panel"] --> P2
        P2 --> V["Verifier calls them<br/>(video or audio)"]
        V -->|approve| LIVE(["ACTIVE — visible on website"])
        V -->|reject| REJ(["REJECTED — sees the reason"])
    end

    subgraph DEMAND["Customers finding them"]
        C1["Customer searches<br/>service + city"] --> C2["Opens a profile"]
        C2 --> C3["Taps Call / WhatsApp"]
        C3 --> C4["OTP login (once)"]
        C4 --> C5(["Number shown<br/>4 new pros per day"])
    end

    LIVE --> C1
    C5 -.->|"not built yet"| L["Lead + notification<br/>to the professional"]
```

---

## 3. Who is who

There are **6 roles**. One person (one mobile number / one account) has exactly one account type: **Staff**, **Professional** or **Customer**.

| Role | Who they are | Where they log in | Where they work |
|---|---|---|---|
| **Super Admin** | Owner | `/login/office` (email + password) | Staff panel `/dashboard/manage` |
| **Admin** | Operations lead | `/login/office` | Staff panel |
| **Executive** | Field staff who onboard professionals | `/login/office` | Staff panel |
| **Verifier** | Staff who verify professionals on a call | `/login/office` | Staff panel |
| **Professional** | The karigar | `/login/professional` (mobile + OTP) | Professional panel `/dashboard/professional` |
| **Customer** | Anyone needing work done | OTP popup on the website (no separate page) | Public website |
| *Visitor* | Not logged in | — | Public website (browse only) |

Local-development login for staff: `admin@hathodi.com` / `Admin@123` (Super Admin). Local only; production uses the admin created by the production-mode seed.

---

## 4. What each role can do

### 4.1 Staff permissions (who can do what in the staff panel)

✅ = allowed · — = not allowed (the menu item is hidden **and** the server refuses).

| Action | Super Admin | Admin | Executive | Verifier |
|---|:-:|:-:|:-:|:-:|
| See the dashboard overview | ✅ | ✅ | ✅ | ✅ |
| See leads | ✅ | ✅ | ✅ | ✅ |
| **Professionals:** add, edit details, address, work & prices, areas | ✅ | ✅ | ✅ | — |
| **Professionals:** suspend / block / re-activate a live one | ✅ | ✅ | ✅ | — |
| **Verification:** approve or reject after the call | ✅ | ✅ | — | ✅ |
| **Employees:** add, edit, set areas, change status | ✅ | ✅ | — | — |
| **Managers:** assign who reports to whom | ✅ | ✅ | — | — |
| **Users:** create, edit, activate / deactivate | ✅ | ✅ | — | — |
| **Locations:** add localities | ✅ | ✅ | — | — |
| **Professions & services:** add / edit / delete, upload images | ✅ | ✅ | — | — |
| **Roles:** create roles, tick permissions | ✅ | — | — | — |

Good to know:
- These are the **default** permissions. A Super Admin can change them on the **Roles** page, and changes apply instantly.
- If someone's **role** is changed, they must log out and log in again to see it.
- Super Admin can never be edited or switched off.
- An employee **can't be terminated** while professionals are still assigned to them. Reassign those professionals first.

### 4.2 Professional (karigar)

- Sign up or log in with **just a mobile number + OTP**. A new number creates the account automatically.
- Everything shows in **Hindi by default**. The **हिंदी / EN** switch is always at the top.
- Fill in and edit their own profile: **name & photo, address, work & prices, service areas**.
- See their verification status, and the reason if rejected.
- See **how customers will see them** (live preview).
- See their leads list (empty until lead creation is built).
- **Can't** change their own status, approve themselves, or change their login mobile number.

### 4.3 Customer

- Browse and search everything **without logging in**.
- To see a professional's phone number: tap **Call Now / WhatsApp**, verify their mobile with an OTP once, and the number appears.
- **4 new professionals per day** (resets at midnight IST). Opening the same professional again that day is free.
- **My Contacts** page: everyone they have contacted, and how many contacts are left today.

---

## 5. Every screen and what it does

### 5.1 Public website (customers & visitors)

| Page | URL | What you can do there |
|---|---|---|
| Home | `/` | Search by service + city, pick a popular service, see recently verified professionals, "Join as Professional" |
| Search results | `/professionals?profession=&city=` | Filter by service and city, page through results |
| Service page | `/electrician` | Pick a city for that service |
| Service in a city | `/electrician/ghaziabad` | List of verified pros; switch service or city; narrow down by locality |
| Service in a locality | `/electrician/ghaziabad/nandgram` | Pros serving that locality (including whole-city pros) |
| All cities | `/cities` | Search a city, or browse state by state |
| City page | `/cities/ghaziabad` | All services available in that city |
| Professional profile | `/professionals/ramesh-kumar-prf000005` | Details, prices, areas, "Verified by Hathodi" box, **Call Now / WhatsApp** |
| My Contacts | `/my-contacts` | (Customer login) everyone contacted + credits left today |
| About | `/about` | How Hathodi verifies professionals |

The header has **Login** (customer OTP popup) and **Join as Professional**.

### 5.2 Professional panel (`/dashboard/professional`)

| Screen | What you can do there |
|---|---|
| **Login** `/login/professional` | Mobile → OTP → in. Hindi/English switch on the card |
| **Home** (Overview) | Welcome + status message (pending / live / rejected with reason); **"Complete your profile" checklist** with progress bar. Each item opens the right form directly; recent leads |
| **My Profile** | Every section shown at a glance. Each has its own **Edit / Add** button that opens just that form in a popup: name & photo, address, work & prices, service areas. Also shows verification status and a customer preview |
| **Leads** | Customers who contacted them (tap the number to call) |

The header always shows the **हिंदी / EN** switch, notifications, the light/dark toggle and the account menu.

### 5.3 Staff panel (`/dashboard/manage`)

| Screen | Who sees it | What you can do there |
|---|---|---|
| **Overview** | All staff | User counts, pending verifications, recent users |
| **Users** | Admin+ | Search and filter all accounts, create a user, edit, activate / deactivate in bulk. Staff accounts are managed from Employees instead |
| **Roles** | Super Admin | Add a role, rename it, tick its permissions, switch it on or off |
| **Employees** | Admin+ | Add an employee (gets an `EMP0001` code), filter, bulk status change. **Detail page:** edit profile, areas, status, manager, team |
| **Managers** | Admin+ | See who manages whom and assign managers |
| **Professionals** | Admin, Executive | List with filters (status, profession, area, experience, joined), add a professional, suspend / block / re-activate. **Detail page:** edit basic details plus a step form: Address → Work & services → Areas → **Verification** |
| **Verification** | Admin, Verifier | Tabs: Pending / Approved / Rejected. Open one, then in the Verification step pick **Video** (choose the ID seen: Aadhaar / Voter ID / DL) or **Audio** (tick "name & address confirmed"), write a remark, then **Approve** or **Reject** |
| **Leads** | All staff | Read-only list of leads |
| **Locations** | Admin+ | States → cities → localities; add a locality |
| **Professions & Services** | Admin+ | Add / edit / delete professions and their services, with images |
| **My Profile** | All staff | Own details and photo |

Header extras: **Search pages (Ctrl + K)** to jump to any screen, light/dark toggle, account menu.

---

## 6. Life of a professional (statuses)

```mermaid
stateDiagram-v2
    [*] --> PENDING: signs up / added by staff
    PENDING --> ACTIVE: Verifier approves
    PENDING --> REJECTED: Verifier rejects (final)
    ACTIVE --> SUSPENDED: temporary hold
    ACTIVE --> BLOCKED: serious issue
    SUSPENDED --> ACTIVE
    BLOCKED --> ACTIVE
    SUSPENDED --> BLOCKED
    BLOCKED --> SUSPENDED
```

Only **ACTIVE** professionals appear on the website.

---

## 7. Not built yet (so you don't go looking for it)

- **Real SMS for OTP.** The code is shown on screen for now.
- **Leads aren't created** when a customer unlocks a number, so lead lists stay empty.
- **Notifications** (the bell exists, but there's no data behind it).
- **Reviews & ratings**, **photo gallery** and **featured professionals**.
- **Image uploads** need Cloudinary keys in `.env`.

---

## 8. Testing with demo data

```bash
node --env-file=.env prisma/seeds/demo/demo-professionals.js          # add ~20 verified demo professionals
node --env-file=.env prisma/seeds/demo/demo-professionals.js --clean  # remove them (all phones starting 90000000)
```

---

## More detail

[PRD](./01-prd.md) · [User stories](./02-user-stories.md) · [Feature status](./03-feature-status.md) · [Roadmap](./04-roadmap.md) · [Lead module spec](./05-lead-module-spec.md) · [User flow diagrams](./06-user-flows.md) · [Roles & permissions (technical)](../authentication/02-role-permission.md)
