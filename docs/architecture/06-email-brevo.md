# Email (Brevo SMTP)

Hathodi sends two kinds of **transactional** email, both to staff: **verify your email** and **reset your password** (forgot password). Volume is tiny. They go out over plain **SMTP**, so any provider works; we use **Brevo**.

Code: `src/lib/mailer.js` (sending + the HTML template), `src/services/auth/staff-account-email.service.js` (what is sent and when). Test tool: `npm run mail:test`.

> Professionals and customers get no email (they sign in by mobile number + OTP), so email only matters for staff accounts.

## Behaviour without / with settings

| Situation | What happens |
|---|---|
| No `SMTP_*` set, development | The email is printed in the server terminal and the link is shown on screen. Nothing is sent. |
| No `SMTP_*` set, **production** | Sending fails with "Email is not configured" (loudly on purpose). |
| Settings present | The message goes through Brevo. Connections time out after 10–15 s instead of hanging. |

## One-time setup

### 1. Brevo account
Create a free account at brevo.com and complete the profile it asks for. Check the current free-plan daily sending limit on Brevo's pricing page; staff emails will stay far below it.

### 2. Verify the sender (do not skip: this decides inbox vs spam)
Use an address **on your own domain** (for example `no-reply@<your-domain>`), not a Gmail address: mail "from Gmail" sent through a third party fails Gmail's own checks and lands in spam.

1. Brevo → **Senders, Domains & Dedicated IPs** → **Domains** → add your domain.
2. Brevo shows a few DNS records (a verification code, **DKIM**, and a **DMARC** suggestion). Add them exactly as shown at the place where the domain's DNS is managed (the registrar or Cloudflare), then press *Authenticate* in Brevo. DNS can take from minutes to a day.
3. **Senders** → add the sending address (e.g. `no-reply@<your-domain>`), which must be on the authenticated domain.

Until the domain is ready you can verify a single sender address for testing, but do not launch like that.

### 3. SMTP login and key
Brevo → **SMTP & API** → **SMTP** tab.

- **Login**: shown on that page. It is *not* your account password.
- **SMTP key**: press *Generate a new SMTP key*, name it (e.g. `hathodi-production`), and copy it at once: it is shown only once.

### 4. Put the values in `.env`
```
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=<the Login from the SMTP tab>
SMTP_PASS=<the SMTP key>
MAIL_FROM="Hathodi <no-reply@your-domain>"
```
`MAIL_FROM` must use the verified sender/domain. Port 587 uses STARTTLS; 465 (SSL) also works if 587 is blocked on a network.

On the host (Vercel → *Settings → Environment Variables*) add the **same five** for *Production*, then redeploy. Use a **separate SMTP key for production** and another for your own computer, so either can be revoked on its own.

### 5. Test
```
npm run mail:test -- you@example.com
```
It logs in to Brevo (step 1), sends one message (step 2), and explains any error in plain words. Check the inbox **and spam**. Then try the real flow: staff login → *Forgot password*. Sent messages and any bounce show in Brevo → **Transactional → Logs**.

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| `EAUTH` / "Login refused" | `SMTP_USER` is not the SMTP **Login**, or `SMTP_PASS` is not an **SMTP key** (not the account password). Generate a fresh key. |
| Sender rejected / `EENVELOPE` | `MAIL_FROM` is not a verified sender, or its domain is not authenticated yet. |
| Arrives in spam | Domain not authenticated (DKIM/DMARC), or the From address is a Gmail/Yahoo one. Fix step 2. |
| Times out / cannot connect | The network blocks the port. Try 465 (`SMTP_PORT=465`) or 2525. |
| Works locally, not in production | The five variables were not added to the host's *Production* environment, or the site was not redeployed after adding them. |
| Sends stopped suddenly | Daily limit reached, or Brevo paused the account after bounces. Check Brevo → Logs and the account notices. |
| "Email is not configured" in production | `SMTP_HOST`, `SMTP_USER` or `SMTP_PASS` is empty on the host. |

## Security

- The SMTP key is a password: only in `.env` (git-ignored) and the host's environment settings, never in chat, code or screenshots. If it was ever shared, delete it in Brevo and generate a new one.
- Only people who legitimately own a staff account can trigger these emails; reset links expire after 30 minutes and verify links after 24 hours (see `staff-account-email.service.js`).
- "Forgot password" answers the same way whether or not the address exists, so it cannot be used to discover which staff emails are registered.

## Pre-launch checklist

- [ ] Domain authenticated in Brevo (verification, DKIM, DMARC) and the sender added
- [ ] Production SMTP key created; the five variables set on the host; site redeployed
- [ ] `npm run mail:test` succeeds and the message reaches the inbox (not spam)
- [ ] Forgot-password and verify-email tried once with a real staff account
- [ ] `NEXT_PUBLIC_SITE_URL` is the live domain (the links inside emails use it)
