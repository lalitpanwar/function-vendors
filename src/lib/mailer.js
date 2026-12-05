/**
 * -------------------------------------
 * File: mailer.js
 *
 * Purpose: send transactional email (verify email, reset password) over
 * SMTP — works with any provider that offers SMTP: Brevo, Resend, Zoho,
 * Gmail (app password), Amazon SES…
 *
 * Config (.env):
 *   SMTP_HOST, SMTP_PORT (465 = SSL, 587 = STARTTLS), SMTP_USER, SMTP_PASS,
 *   MAIL_FROM  e.g. "Function Vendors <no-reply@yourdomain.com>"
 *
 * Without SMTP settings, in development the email is printed to the server
 * console and the link is handed back to the caller so the UI can show it
 * (like the on-screen OTP); in production sending fails loudly instead.
 *
 * Server-only.
 * -------------------------------------
 */

import nodemailer from "nodemailer";

import { BRAND_COLOR, BRAND_SOFT_COLOR } from "@/lib/seo";

let transport;

export function isMailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransport() {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 587);
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      // On serverless hosting a hung connection would hold the request open;
      // fail fast instead so the user gets an error they can retry.
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return transport;
}

/**
 * @returns {Promise<{ sent: boolean, devPreview: boolean }>}
 *   devPreview = not really sent (no SMTP, development) — caller may show the link.
 */
export async function sendMail({ to, subject, text, html }) {
  if (!isMailConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email is not configured (SMTP_HOST / SMTP_USER / SMTP_PASS).");
    }
    console.info(`\n[mail:dev] To: ${to}\n[mail:dev] Subject: ${subject}\n${text}\n`);
    return { sent: false, devPreview: true };
  }

  await getTransport().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
  return { sent: true, devPreview: false };
}

/** Simple branded HTML email with one button. */
export function actionEmailHtml({ heading, intro, buttonLabel, url, footer }) {
  return `<!doctype html><html><body style="margin:0;background:${BRAND_SOFT_COLOR};font-family:Arial,Helvetica,sans-serif;color:#111827">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;padding:32px">
<tr><td style="font-size:20px;font-weight:bold;color:${BRAND_COLOR};padding-bottom:16px">Function Vendors</td></tr>
<tr><td style="font-size:18px;font-weight:bold;padding-bottom:8px">${heading}</td></tr>
<tr><td style="font-size:15px;line-height:1.5;color:#374151;padding-bottom:24px">${intro}</td></tr>
<tr><td style="padding-bottom:24px"><a href="${url}" style="display:inline-block;background:${BRAND_COLOR};color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:999px">${buttonLabel}</a></td></tr>
<tr><td style="font-size:12px;line-height:1.5;color:#6b7280">${footer}<br><br>If the button doesn't work, paste this link in your browser:<br><span style="word-break:break-all">${url}</span></td></tr>
</table></td></tr></table></body></html>`;
}
