/**
 * Checks the email setup (SMTP) end to end and sends one test message.
 *
 *   npm run mail:test -- you@example.com
 *
 * Reads SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS / MAIL_FROM from .env.
 * Step 1 logs in to the SMTP server; step 2 sends the message. The error
 * (wrong key, sender not verified, blocked port…) is printed in plain words.
 * No secret is ever printed.
 */
import nodemailer from "nodemailer";

const to = process.argv[2];
const { SMTP_HOST, SMTP_PORT = "587", SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

if (!to || !to.includes("@")) fail("Give the address to send the test to:  npm run mail:test -- you@example.com");
const missing = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "MAIL_FROM"].filter((key) => !process.env[key]);
if (missing.length) fail(`Missing in .env: ${missing.join(", ")}`);

const port = Number(SMTP_PORT);
const transport = nodemailer.createTransport({
  host: SMTP_HOST,
  port,
  secure: port === 465,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

console.log(`Server  : ${SMTP_HOST}:${port} (${port === 465 ? "SSL" : "STARTTLS"})`);
console.log(`From    : ${MAIL_FROM}`);
console.log(`To      : ${to}\n`);

const HINTS = {
  EAUTH: "Login refused. Use the SMTP login and SMTP key from Brevo → SMTP & API (not your account password).",
  ECONNECTION: "Could not connect. Check SMTP_HOST and SMTP_PORT (587 or 465), and that your network allows it.",
  ETIMEDOUT: "Timed out. The port may be blocked on this network; try 465 or 2525.",
  ESOCKET: "Connection problem. Check SMTP_HOST / SMTP_PORT.",
  EENVELOPE: "The server refused the sender or recipient. Is the MAIL_FROM address a verified sender in Brevo?",
  EMESSAGE: "The message was rejected. Verify the sender / domain in Brevo, then try again.",
};

try {
  await transport.verify();
  console.log("✔ 1/2  Logged in to the SMTP server");
} catch (error) {
  fail(`${HINTS[error.code] ?? "SMTP login failed."}\n  (${error.code ?? "error"}: ${error.message})`);
}

try {
  const info = await transport.sendMail({
    from: MAIL_FROM,
    to,
    subject: "Function Vendors email test",
    text: "If you can read this, Function Vendors can send email.\n\nChecked from: npm run mail:test",
    html: "<p>If you can read this, <b>Function Vendors can send email</b>.</p><p style='color:#6b7280;font-size:12px'>Checked from: npm run mail:test</p>",
  });
  console.log(`✔ 2/2  Accepted for delivery (id ${info.messageId})`);
  console.log("\nNow check the inbox, and the spam folder, of " + to + ".");
  console.log("In Brevo you can follow it under Transactional → Logs.\n");
} catch (error) {
  fail(`${HINTS[error.code] ?? "Sending failed."}\n  (${error.code ?? "error"}: ${error.message})`);
}
