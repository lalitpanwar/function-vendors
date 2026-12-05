# Staged launch (hidden deploy → real data → public)

Do not show an empty or demo site on the public domain. Launch in three stages: deploy it **hidden**, fill it with **real** professionals, then switch it **public**.

## Two databases

| | Used for | Contents |
|---|---|---|
| **Development** (current Neon database) | your own testing | demo professionals, test accounts, `dummy-` blog content |
| **Production** (a new Neon database or branch) | the live site | tables, base data (roles, permissions, cities, professions), one admin, then **only real professionals** |

Never point production at the development database and never copy demo professionals into production: fake people with "verified" badges break the site's promise.

## The launch switch: `SITE_INDEXING`

`src/lib/indexing.mjs` decides whether search engines may index the site.

| Situation | Result |
|---|---|
| `SITE_INDEXING=false` | **Hidden** |
| `NEXT_PUBLIC_SITE_URL` is `localhost`, a `*.vercel.app` address, or missing | **Hidden** (automatically, even if you forget the switch) |
| A real domain and `SITE_INDEXING` not `false` | **Public** |

"Hidden" means all four at once: `robots.txt` is `Disallow: /`, every page has `<meta name="robots" content="noindex, nofollow">`, every response carries the header `X-Robots-Tag: noindex, nofollow, noarchive`, and `sitemap.xml` is empty. People who know the URL can still open the site; search engines are told to stay out.

`NEXT_PUBLIC_SITE_URL` is baked in at build time, so after changing it (or `SITE_INDEXING`) **redeploy**.

## Stage 1 — hidden deploy

1. **Create the production database** (Neon: new project or branch, region Singapore like the app) and copy its pooled connection string.
2. **Run the guided setup** (creates the tables, the base data and your one admin) from your computer:
   ```bash
   npm run db:prod-setup
   ```
   It asks for the production connection string (typing is hidden), your real admin email and a password (10+ characters), shows which database it will use, and waits for you to type `yes`. Then it runs the migrations and the production-mode seed, and prints counts so you can see it worked (tables, roles, permissions, cities, professions, 1 staff account, 0 professionals). It works the same in PowerShell, cmd and bash.
   - It **refuses** to run if the string is your development database (the one in `.env`), so nothing can be changed there by mistake.
   - It does not save the string or the password anywhere.
   - Safe to run again: existing tables and the admin's password are left alone.
   - **Do not** run `demo-professionals.js` against production.

   *Manual way, only if you cannot use the script (PowerShell syntax; `VAR=value command` does not work in PowerShell):*
   ```powershell
   $env:DATABASE_URL="<production pooled string>"
   npx prisma migrate deploy
   $env:SEED_PRODUCTION="true"; $env:SEED_ADMIN_EMAIL="<real email>"; $env:SEED_ADMIN_PASSWORD="<10+ characters>"
   npx prisma db seed
   ```
   Set `$env:DATABASE_URL` in the **same** window you run Prisma in. If it is missing there, Prisma silently falls back to the development string in `.env`.
3. **Check in Neon** (project `hathodi-prod` → Tables / SQL Editor) that the tables exist.
4. **Vercel → Settings → Environment Variables** (Production):
   `DATABASE_URL` (production), `AUTH_SECRET` (a new long random value, not the development one), `NEXT_PUBLIC_SITE_URL` (the `.vercel.app` address for now), `SITE_INDEXING=false`, `CLOUDINARY_*`, the three Sanity variables. Leave `NEXT_PUBLIC_PROFESSIONAL_SIGNUP` unset (self sign-up stays closed). Add `SMTP_*` / `MAIL_FROM` when email is ready ([06-email-brevo.md](./06-email-brevo.md)).
5. **Deploy.** Then check it is hidden:
   ```bash
   curl https://<your>.vercel.app/robots.txt          # Disallow: /
   curl -I https://<your>.vercel.app/                  # x-robots-tag: noindex, nofollow, noarchive
   ```
6. **Log in as the admin and change the password** (your account page → change password). Share the URL with nobody yet.

Until email is set up, *forgot password* and *verify email* show an error in production; signing in is not affected.

### Phone login (OTP) on the hidden site

There is no SMS gateway yet, so the login codes are normally shown on screen. That is only safe on a private machine, so the code refuses to do it on a live site (`src/lib/otp-delivery.js`):

| Where | On-screen OTP |
|---|---|
| Local development | allowed |
| Hidden deployment (`SITE_INDEXING=false` or a `*.vercel.app` URL) **and** `ALLOW_ONSCREEN_OTP=true` | allowed, for your own testing of the customer unlock / professional login |
| Public site (real domain, indexing on) | **never**, even if `ALLOW_ONSCREEN_OTP` is set; the phone logins just say "Phone verification isn't available yet" |

So for testing on the hidden site, set `ALLOW_ONSCREEN_OTP=true`; remove it before launch (it stops working on its own once the site is public).

## Launch blocker: phone verification

**Before the site goes public, customers and professionals need a way to receive a login code.** Without it, customers cannot unlock a professional's number (the OTP wall that protects numbers from bots) and professionals cannot sign in to edit their own profile (staff can still edit for them). Options:

1. **SMS with a gateway** (MSG91, Fast2SMS, Twilio…): India requires DLT registration for SMS, so allow time. Plug it into `generateOtp()`: send `code` there and stop returning it.
2. **Email OTP for customers** through Brevo (free tier), if a few months without SMS is acceptable.
3. A temporary captcha + stricter limits instead of OTP: weaker against scraping; decide knowingly.

Decide this during Stage 2.

## Stage 2 — real data

Add professionals through the staff dashboard (create → complete the profile → verify on a call, as in the normal workflow). Start with **one city** (Ghaziabad).

Before going public aim for at least:

| Trade | Verified professionals |
|---|---|
| Electrician | 5 |
| Plumber | 5 |
| Carpenter | 4 |
| Painter | 4 |

Each with a photo, services with rates, and the areas served. Also have **3–5 blog posts** published and the Sanity `dummy-` documents deleted. (The home page hides its "N verified professionals" line below 10, and empty listing pages are already `noindex`, but a visitor still sees a thin site, so wait.)

## Stage 3 — go public (launch day)

1. Vercel → Domains → add your domain; set the DNS records Vercel shows.
2. Authenticate the same domain in Brevo (DKIM / DMARC records) and add the SMTP variables — see [06-email-brevo.md](./06-email-brevo.md).
3. Set `NEXT_PUBLIC_SITE_URL` to the real domain (`https://…`), **remove `SITE_INDEXING`** (or set it to `true`), **redeploy**.
4. Check:
   - `/robots.txt` allows crawling and lists the sitemap; `/sitemap.xml` has URLs.
   - A page's canonical and `og:url` use the real domain; no `x-robots-tag` header; `<meta name="robots">` says `index, follow`.
5. Google Search Console: add the domain, set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, submit `/sitemap.xml`. Set `NEXT_PUBLIC_GTM_ID` for Tag Manager.
6. Sanity webhook URL → `https://<domain>/api/revalidate/blog`; confirm the blog updates when you publish.
7. Walk through: search → profile → OTP → unlock → call; staff login → forgot password; leave a review → approve it in the dashboard.

## Hiding the site again

Set `SITE_INDEXING=false`, redeploy. Pages already in Google take time to drop out; request removal in Search Console if it is urgent.
