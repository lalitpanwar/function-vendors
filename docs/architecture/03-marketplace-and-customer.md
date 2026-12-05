# Marketplace & Customer-Facing Side

The `(marketplace)` route group — everything an anonymous visitor or a `CUSTOMER`-role
account can reach. Wrapped in `SiteShell` (`SiteHeader`/`SiteFooter`), sky-blue themed,
visually distinct from the staff/professional dashboards.

## URL structure (SEO-first)

Built for ranking, not just navigation — see the reasoning in the profession-first vs
city-first tradeoff below.

```
/                                                  → homepage
/[professionSlug]                                  → pillar page: cities that have this profession
/[professionSlug]/[citySlug]                       → money page: "Plumbers in Ghaziabad"
/[professionSlug]/[citySlug]/[localitySlug]         → "Plumbers in Nandgram, Ghaziabad"
/cities                                             → browse index (search + collapsed-by-state accordion)
/cities/[citySlug]                                  → reverse hub: "All Services in Ghaziabad"
/professionals                                      → general search (query-string filtered, ?profession=&city=&page=)
/professionals/[slug]                               → canonical profile (slug = name-slug + professionalCode, e.g. suraj-prf000003)
/my-contacts                                        → customer's own contact history (self-guarded, no route-level gate)
```

**Why profession-first, not city-first:** professions are a small, fixed set — clustering by
profession then location concentrates topical SEO authority on each trade, instead of
splitting it thin across per-city silos. City-first would only pay off if the goal were "be
the directory for one city," which isn't the goal here.

**Why nested `city → locality`, not the reverse:** `Locality.slug` is only unique *within its
city* (`@@unique([cityId, slug])`) — a locality-first URL would need globally-unique locality
slugs across the whole country, a much bigger collision risk than city slugs. `City.slug` was
itself only unique *per state* until this work — two seeded cities genuinely collided
(`bilaspur` in both Chhattisgarh and Himachal Pradesh; `udaipur` in both Rajasthan and
Tripura) and were disambiguated (`bilaspur-cg`/`bilaspur-hp`, `udaipur-rj`/`udaipur-tr`) so a
flat `/cities/[citySlug]` route can resolve a city by slug alone.

**Thin-content guard:** a locality page only gets indexed (no `noindex`) once it has ≥3
professionals; below that it still renders (so internal links/chips never 404) but is
excluded from the sitemap and marked `noindex,follow`. `src/app/sitemap.js` and
`src/app/robots.js` are generated from `get-marketplace-sitemap-data.service.js`, which
derives every combination from one pass over active professionals rather than a query per
combo.

**Individual professional slugs are computed, not stored** (`src/lib/professional-slug.js`)
— `${slugify(name)}-${professionalCode}`. Only the trailing code is actually looked up; a
stale name in an old shared link (professional renamed) or a hand-typed slug still resolves,
then 301s to the current canonical slug. No migration needed if a name changes.

**`src/lib/routes.js`** is the single source of truth for every route in the app (marketplace,
auth, both dashboards) — `sitemap.js`/`robots.js` and most of the app build hrefs from it now.

## Phone numbers are gated, not public

`PUBLIC_USER_DETAIL_SELECT` in `src/repositories/marketplace/professional.repository.js`
does **not** include `phone` — it's unreachable through the normal profile fetch at all. The
only path to it is `findProfessionalPhoneById`, called from
`reveal-professional-contact.service.js` after a reveal is authorized.

**Flow:** clicking Call Now / WhatsApp on a profile (`ContactReveal.jsx`) never puts the
number in the button itself, even after unlocking — every click calls
`requestContactRevealAction`. If the visitor isn't a verified customer yet, it opens
`CustomerAuthDialog` (phone → OTP, name only asked if that phone has no account yet →
`sendCustomerOtpAction` reports `isNewUser`). Once verified (or if already verified), the
number comes back and is shown once in a confirmation dialog with the real Call/WhatsApp
buttons inside — cached in memory for the rest of the visit, never written into the page's
own trigger buttons.

**Daily credits, not a hard paywall:** a verified customer phone gets 4 reveal credits per
IST calendar day (`ContactReveal` model, `src/services/marketplace/reveal-professional-contact.service.js`).
Unlocking the *same* professional again the same day is free (existing `ContactReveal` row
found, no new credit spent); a 5th *new* professional that day gets "Your daily credits are
over. Wait for next day." `getISTDateOnly()` (`src/lib/ist-date.js`) normalizes the day
boundary to IST midnight regardless of server timezone — this is deliberately not UTC
midnight.

**This is temporary, acknowledged tech debt, not the intended end state:** no real SMS
gateway is wired up yet (`generateOtp` returns the plain code in its response, same stopgap
`professional-login` already used — see `03-professional-self-service.md`), so right now the
OTP step is not yet a real barrier. It's being added within days. Revealing the *raw* phone
number at all (rather than call-masking through a proxy number) is also a known tradeoff —
once a customer has the number, all future contact happens off-platform, which works against
introducing commission/subscription billing later. Documented, not solved, as of this
writing — see the conversation history if the reasoning needs revisiting.

**A phone can only be one account type.** `send-customer-otp.action.js` and
`send-professional-otp.action.js` both refuse (before even generating an OTP) a phone number
that's already registered under a different role (Staff or the other of
Professional/Customer) — otherwise someone could sign into their real Staff/Professional
session from the wrong login surface. Enforced twice: once at the send-OTP step (clear
message, no OTP wasted) and again inside `authenticateCustomerUser`/`authenticateProfessionalUser`
(defense in depth).

## Customer account model

**No dedicated `Customer` table.** A customer is a `User` row + `CUSTOMER` `UserRole`, the
same pattern as Professional (`User` + `Professional` row + `PROFESSIONAL` role). No
migration was needed — the role was already seeded.

**No standalone login page.** `CustomerAuthDialog` is the only entry point, reused in three
places (header "Login", `ContactReveal`, `/my-contacts`'s login prompt) — no separate
`/login/customer` page exists. `customerLoginAction` signs in with `redirect: false` (it's
called from a dialog, not a page submit) and updates `SiteHeader` via `onVerified` →
`router.refresh()`. Logging out (`customerLogoutAction`) is also `redirect: false` +
`router.refresh()`, so the customer stays on whatever page they were on instead of bouncing
to the homepage.

**`/my-contacts`** is a plain marketplace page, not a `DashboardShell`-wrapped area — no
sidebar, matches the rest of the marketplace's look. Guards itself inline (`auth()` +
`isCustomer(roles)` check in the page, not a proxy-level route prefix — there's no
`/dashboard/customer/*` tree). Shows: total professionals contacted, today's credit
used/remaining, and a card grid (deduped to one card per professional — the same professional
unlocked again on a later day would otherwise show twice) with profession, area, and the date
first contacted.

**An earlier version of this had a full `/dashboard/customer/*` area** (sidebar, Overview/My
Profile/My Requests, mirroring the staff dashboard's look) — deliberately removed in favor of
the dialog + `/my-contacts` approach above. If you find stray references to it, they're dead.

## Anti-scraping (interim, see the phone-gate caveat above)

`src/middleware/anti-scraping.js`, wired into `src/proxy.js` (whose matcher now covers the
whole app, not just `/dashboard`+`/login` as before this work): blocks known scraper
User-Agents (`python-requests`, `curl`, `scrapy`, empty UA, etc.) outright, rate-limits
everyone else to 60 requests/minute per IP (in-memory `Map`, fine for one Node process — swap
for Redis/Upstash if this ever runs multiple instances), and **never** touches real
search-engine or link-preview bots (Googlebot, Bingbot, WhatsApp, Facebook/Twitter/LinkedIn
preview crawlers) — blocking those would break the SEO structure above and social link
previews. Scoped off `/dashboard/*` (already login-gated, not a scraping target).

This protects the *rest* of a profile (name, bio, services, price, area) — none of that has
any gate beyond this. Only the phone number has the credit-based gate described above.

## What's still not built

**Lead creation is the real gap, unaffected by any of the above.** `ContactReveal` (this
work) answers "did we show this customer the phone number" — it is *not* the `Lead` model
staff/professional dashboards already display. Nothing yet creates a `Lead` row; "Call Now" /
"Request Callback" as tracked events (`LeadContactMethod`, `LeadStatus`, professional
notification on new lead) is still exactly the gap described in `02-pending-work.md`. A
customer revealing a number today leaves no `Lead` behind — only a `ContactReveal` row.
