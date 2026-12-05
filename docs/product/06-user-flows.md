# User Flows

Each flow below shows what a user sees step by step, what the system does at each step, and which outcomes are possible. Diagrams are Mermaid: they render on GitHub and in VS Code's Markdown preview (with a Mermaid extension).

Legend used in diagrams: **rounded box** = screen · **diamond** = decision / system check · **stadium** = end state · dashed arrow = not built yet (target).

Related: [PRD](./01-prd.md) · [User stories](./02-user-stories.md) · [Lead module spec](./05-lead-module-spec.md)

---

## 0. Site map (information architecture)

```mermaid
flowchart TB
    subgraph PUBLIC["Marketplace (public)"]
        H["/ Home"]
        PS["/professionals — Search"]
        PP["/professionals/{name}-{code} — Profile"]
        CI["/cities — All cities"]
        CH["/cities/{city} — Services in city"]
        PR["/{profession} — Pillar"]
        PC["/{profession}/{city} — Listing"]
        PL["/{profession}/{city}/{locality} — Listing"]
        MC["/my-contacts — Customer history"]
        AB["/about — About & trust"]
    end

    subgraph AUTH["Login"]
        L["/login — chooser"]
        LO["/login/office — Staff"]
        LP["/login/professional — Karigar"]
        CD(["CustomerAuthDialog (modal, no page)"])
    end

    subgraph PRO["/dashboard/professional"]
        PO["Overview + onboarding wizard"]
        PPR["My Profile"]
        PLD["Leads"]
    end

    subgraph MAN["/dashboard/manage"]
        MO["Overview"]
        MP["Professionals"]
        MV["Verification queue"]
        ML["Leads"]
        ME["Employees / Managers"]
        MU["Users / Roles"]
        MM["Locations / Professions"]
    end

    H --> PS & CI & PR
    PR --> PC --> PL
    CI --> CH --> PC
    PS & PC & PL --> PP
    PP -. needs login .-> CD
    H -. Join as Professional .-> LP
    L --> LO & LP
    LO --> MAN
    LP --> PRO
```

---

## 1. Customer: discover a professional

Customers usually arrive from Google on a listing page, not on the homepage.

```mermaid
flowchart LR
    G([Google: "plumber in nandgram"]) --> PL("/plumber/ghaziabad/nandgram")
    D([Direct / WhatsApp link]) --> H("Home")

    H -->|"Pick service tile"| PR("/plumber — choose city")
    H -->|"Search bar: service + city"| PS("/professionals?profession=&city=")
    H -->|"Pick city chip"| CH("/cities/ghaziabad")

    PR --> PC("/plumber/ghaziabad")
    CH --> PC
    PC -->|"Locality chip"| PL
    PC -->|"Switch service / city"| PC

    PC --> CARD{"Professional cards:<br/>verified badge · rating ·<br/>experience · area · starting price"}
    PL --> CARD
    PS --> CARD
    CARD -->|"Tap card"| PP("Profile page")
    PC -->|"0 results"| EMPTY("Empty state →<br/>try nearby city / other service")
```

**What makes a listing page trustworthy:**
- Every card shows a **Verified** badge, because only ACTIVE (verified) professionals are listed.
- Experience in years, service area, and the lowest service price ("from ₹X").
- A rating if one exists, otherwise a "New on Hathodi" label instead of 0 stars.

---

## 2. Customer: contact a professional (phone reveal)

This is the core conversion flow. The phone number is **never** in the page HTML.

```mermaid
flowchart TD
    P("Profile page") -->|"Tap Call Now / WhatsApp"| A{"Logged in<br/>as customer?"}

    A -->|No| AUTH("CustomerAuthDialog<br/>(see flow 3)")
    AUTH -->|verified| A
    AUTH -->|closed| P

    A -->|Yes| SAME{"Already revealed<br/>this pro today?"}
    SAME -->|Yes — free| SHOW
    SAME -->|No| CR{"Credits left today?<br/>(4 per IST day)"}

    CR -->|"0 left"| OUT(["Alert: 'Daily credits are over —<br/>come back tomorrow'"])
    CR -->|"≥1"| SPEND["Create ContactReveal<br/>(spend 1 credit)"]

    SPEND -.->|"TARGET"| LEAD["Create Lead (CALL_NOW)<br/>+ Notification to pro"]
    SPEND --> SHOW("Dialog: 'Number unlocked'<br/>98xxxxxx12 + Call + WhatsApp")
    LEAD -.-> SHOW

    SHOW -->|"Call"| TEL(["tel:+91… opens dialer"])
    SHOW -->|"WhatsApp"| WA(["wa.me/91… opens WhatsApp"])
    SHOW --> HIST(["Saved in /my-contacts"])
```

**UX rules:**
- On mobile the Call/WhatsApp buttons stay in a **sticky bottom bar**. On desktop they are a sticky sidebar card.
- After the first reveal, the number is kept in memory, so a second tap reopens the dialog instantly.
- Credits left are visible in the header account menu and on `/my-contacts`.

---

## 3. Customer: login / sign-up (OTP dialog)

```mermaid
flowchart TD
    O(["Opened from: header Login ·<br/>Call Now · /my-contacts"]) --> PH("Step 1: enter 10-digit mobile")
    PH -->|Continue| S{"send-customer-otp"}
    S -->|"Phone belongs to Staff/Professional"| ERR1("Inline error: use your own login")
    ERR1 --> PH
    S -->|OK| OTP("Step 2: enter 6-digit OTP<br/>(+ Name field if new number)")
    OTP -->|"Change number"| PH
    OTP -->|Verify| V{"OTP valid?<br/>(5 min, attempt-limited)"}
    V -->|No| ERR2("Inline error") --> OTP
    V -->|"Yes, new number"| NEW["Create User + CUSTOMER role"] --> DONE
    V -->|"Yes, existing"| DONE(["Signed in → dialog closes →<br/>caller continues (e.g. reveal)"])
```

---

## 4. Customer: my contacts

```mermaid
flowchart LR
    H("Header → My Account") --> MC{"/my-contacts<br/>logged in?"}
    MC -->|No| LP("Login prompt → OTP dialog") --> MC
    MC -->|Yes| PAGE("Stats: total contacted · credits today<br/>Grid: one card per professional")
    PAGE -->|"Tap card"| PP("Profile → Call again (free same day)")
    PAGE -.->|"TARGET"| REV("Rate this professional")
```

---

## 5. Professional: sign up and onboarding

```mermaid
flowchart TD
    J(["'Join as Professional' on site<br/>or /login/professional"]) --> PH("Enter mobile")
    PH --> OTP("Enter OTP")
    OTP --> E{"Account exists?"}
    E -->|No| C["Create User + Professional (PENDING)<br/>+ PROFESSIONAL role"]
    E -->|Yes| DASH
    C --> DASH("Dashboard: onboarding wizard + live preview")

    DASH --> S1("1 · Profile — photo, name, bio, experience")
    S1 --> S2("2 · Address")
    S2 --> S3("3 · Professions & Services (+ price)")
    S3 --> S4("4 · Service Areas — localities or whole city")
    S4 --> WAIT(["Banner: 'Our team will verify you<br/>over a video/audio call'"])

    WAIT --> VER{"Verifier decision<br/>(flow 6)"}
    VER -->|ACTIVE| LIVE(["Profile live on marketplace ✓"])
    VER -->|REJECTED| REJ(["Banner shows rejection remark"])
    LIVE -.->|"TARGET"| LEADS("Leads page fills + bell notification")
```

Steps unlock in order, but completed steps stay editable. The completion bar shows N/4.

---

## 6. Staff: onboard and verify a professional

```mermaid
flowchart TD
    subgraph EXEC["Executive (MANAGE_PROFESSIONALS)"]
        E1("Professionals → Add") --> E2("Wizard: profile · address ·<br/>professions/services · areas")
        E2 --> Q[["Status: PENDING"]]
    end

    SELF(["Self sign-up (flow 5)"]) --> Q

    subgraph VERI["Verifier (VERIFY_PROFESSIONALS)"]
        Q --> V1("Verification queue → open profile")
        V1 --> V2{"Call type?"}
        V2 -->|VIDEO| V3("Select ID seen on camera:<br/>Aadhaar / Voter ID / DL")
        V2 -->|AUDIO| V4("Tick 'name & address confirmed'")
        V3 & V4 --> V5("Remark (required)")
        V5 --> V6{"Approve or reject?"}
    end

    V6 -->|Approve| ACT(["ACTIVE — verifiedBy, verifiedAt saved,<br/>appears on marketplace + sitemap"])
    V6 -->|Reject| RJ(["REJECTED — terminal, remark shown to pro"])
```

---

## 7. Staff: moderate a live professional

```mermaid
stateDiagram-v2
    [*] --> PENDING: created (staff or self)
    PENDING --> ACTIVE: Verifier approves (remark)
    PENDING --> REJECTED: Verifier rejects (remark)
    REJECTED --> [*]
    ACTIVE --> SUSPENDED: complaint / break
    ACTIVE --> BLOCKED: fraud / violation
    SUSPENDED --> ACTIVE: reactivate
    BLOCKED --> ACTIVE: deliberate reactivate
    SUSPENDED --> BLOCKED
    BLOCKED --> SUSPENDED

    note right of ACTIVE: Only ACTIVE is visible on the marketplace
```

---

## 8. Admin: staff lifecycle

```mermaid
stateDiagram-v2
    [*] --> ACTIVE: Create employee (User + Employee + role)
    ACTIVE --> ON_LEAVE
    ON_LEAVE --> ACTIVE
    ACTIVE --> SUSPENDED
    SUSPENDED --> ACTIVE
    ACTIVE --> TERMINATED: removes staff role, keeps records
    ON_LEAVE --> TERMINATED
    SUSPENDED --> TERMINATED
    TERMINATED --> ACTIVE: rehire

    note right of TERMINATED: TARGET — blocked while professionals are still assigned
```

---

## 9. Target: lead lifecycle (Phase 1–2)

```mermaid
sequenceDiagram
    actor C as Customer
    participant S as Hathodi
    actor P as Professional

    C->>S: Call Now (verified, credit OK)
    S->>S: ContactReveal + Lead(CALL_NOW) + Notification
    S-->>C: Phone number dialog
    S-->>P: 🔔 "New customer enquiry" (+ SMS in Phase 2)
    C->>P: Calls / WhatsApps directly
    P->>S: Marks lead Contacted → Converted / Lost (Phase 2)
    S-->>C: "Rate your experience" (Phase 2)
    C->>S: Review (moderated) → rating updates on profile
```
