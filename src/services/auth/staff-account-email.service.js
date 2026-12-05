/**
 * ----------------------------------
 * File: staff-account-email.service.js
 *
 * Purpose: staff (office) account security by email —
 *   - email verification links
 *   - forgot password → reset link → new password
 *   - change password while signed in
 *
 * RESPONSIBILITIES:
 * - Issue one-time links (random token in the email, only its SHA-256 hash
 *   stored; verify = 24h, reset = 30 min; a new link replaces older ones)
 * - Never reveal whether an email is registered (forgot password)
 * - On password change/reset: stamp passwordChangedAt so every session
 *   issued before it is rejected (see lib/rbac.js getLiveAccess)
 *
 * NOTE:
 * No Prisma queries here (except the transaction wrapper).
 * ----------------------------------
 */

import { createHash, randomBytes } from "node:crypto";
import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { comparePassword, hashPassword } from "@/lib/bcrypt";
import { actionEmailHtml, sendMail } from "@/lib/mailer";
import { isStaff } from "@/middleware/role";
import { SITE_URL } from "@/lib/site-url";
import { ROUTES } from "@/lib/routes";
import { findUserByEmail, findUserByID, updateUserRecord } from "@/repositories/user/user.repository";
import { findRolesByUserId } from "@/repositories/user-role/user-role.repository";
import {
  createAuthToken,
  deleteUnusedAuthTokens,
  findAuthTokenByHash,
  markAuthTokenUsed,
} from "@/repositories/auth/auth-token.repository";

const VERIFY_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;

const sha256 = (value) => createHash("sha256").update(value).digest("hex");

async function issueToken(userId, type, ttlMs) {
  await deleteUnusedAuthTokens(userId, type);
  const token = randomBytes(32).toString("base64url");
  await createAuthToken({ userId, type, tokenHash: sha256(token), expiresAt: new Date(Date.now() + ttlMs) });
  return token;
}

async function isStaffUser(userId) {
  const roles = (await findRolesByUserId(userId)).map((userRole) => userRole.role.code);
  return isStaff(roles);
}

/** Look up a link: { token row } or { error } (unknown / used / expired). */
async function readToken(rawToken, type) {
  if (!rawToken || typeof rawToken !== "string") return { error: "This link is invalid." };
  const row = await findAuthTokenByHash(sha256(rawToken));
  if (!row || row.type !== type) return { error: "This link is invalid." };
  if (row.usedAt) return { error: "This link has already been used." };
  if (row.expiresAt < new Date()) return { error: "This link has expired. Please ask for a new one." };
  if (!row.user?.isActive) return { error: "This account is disabled." };
  return { row };
}

// ---------- email verification ----------

/**
 * Send (or re-send) the "verify your email" link to a staff user.
 * @returns successResponse with { devLink } when running without SMTP in dev
 */
export async function sendStaffVerificationEmail(userId) {
  const user = await findUserByID(userId);
  if (!user?.email) return errorResponse("This account has no email address.");
  if (user.emailVerifiedAt) return successResponse("Email is already verified.");

  const token = await issueToken(user.id, "EMAIL_VERIFY", VERIFY_TTL_MS);
  const url = `${SITE_URL}${ROUTES.auth.verifyEmail}?token=${token}`;
  const { devPreview } = await sendMail({
    to: user.email,
    subject: "Verify your Function Vendors staff email",
    text: `Hi ${user.name || ""},\n\nPlease confirm this is your email address for your Function Vendors staff account:\n${url}\n\nThe link works for 24 hours.`,
    html: actionEmailHtml({
      heading: "Verify your email",
      intro: `Hi ${user.name || "there"}, please confirm this is your email address for your Function Vendors staff account.`,
      buttonLabel: "Verify email",
      url,
      footer: "This link works for 24 hours. If you didn't expect this email, you can ignore it.",
    }),
  });

  return successResponse(`Verification email sent to ${user.email}.`, devPreview ? { devLink: url } : null);
}

export async function verifyStaffEmail(rawToken) {
  const { row, error } = await readToken(rawToken, "EMAIL_VERIFY");
  if (error) return errorResponse(error);
  await prisma.$transaction(async (tx) => {
    await markAuthTokenUsed(row.id, tx);
    await updateUserRecord(row.userId, { emailVerifiedAt: new Date() }, tx);
  });
  return successResponse("Your email is verified.", { email: row.user.email });
}

// ---------- forgot / reset password ----------

const RESET_SENT_MESSAGE =
  "If that email belongs to a staff account, we've sent a link to reset the password. It works for 30 minutes.";

export async function requestStaffPasswordReset(email) {
  const user = await findUserByEmail(email);
  // Same answer whether or not the account exists — no account discovery.
  if (!user || !user.isActive || !(await isStaffUser(user.id))) {
    return successResponse(RESET_SENT_MESSAGE);
  }

  const token = await issueToken(user.id, "PASSWORD_RESET", RESET_TTL_MS);
  const url = `${SITE_URL}${ROUTES.auth.resetPassword}?token=${token}`;
  const { devPreview } = await sendMail({
    to: user.email,
    subject: "Reset your Function Vendors password",
    text: `Hi ${user.name || ""},\n\nSomeone (hopefully you) asked to reset the password for your Function Vendors staff account.\nSet a new password here:\n${url}\n\nThe link works for 30 minutes. If you didn't ask for this, ignore this email — your password stays the same.`,
    html: actionEmailHtml({
      heading: "Reset your password",
      intro: `Hi ${user.name || "there"}, someone (hopefully you) asked to reset the password for your Function Vendors staff account.`,
      buttonLabel: "Set a new password",
      url,
      footer: "This link works for 30 minutes. If you didn't ask for this, ignore this email — your password stays the same.",
    }),
  });

  return successResponse(RESET_SENT_MESSAGE, devPreview ? { devLink: url } : null);
}

/** For the reset page: is the link still usable? (doesn't use it up) */
export async function checkPasswordResetLink(rawToken) {
  const { row, error } = await readToken(rawToken, "PASSWORD_RESET");
  return error ? { valid: false, error } : { valid: true, email: row.user.email };
}

export async function resetStaffPassword(rawToken, newPassword) {
  const { row, error } = await readToken(rawToken, "PASSWORD_RESET");
  if (error) return errorResponse(error);

  const passwordHash = await hashPassword(newPassword);
  const user = await findUserByID(row.userId);
  await prisma.$transaction(async (tx) => {
    await markAuthTokenUsed(row.id, tx);
    await deleteUnusedAuthTokens(row.userId, "PASSWORD_RESET", tx);
    await updateUserRecord(
      row.userId,
      {
        passwordHash,
        passwordChangedAt: new Date(),
        // Opening the link proved they own the address.
        ...(!user.emailVerifiedAt && { emailVerifiedAt: new Date() }),
      },
      tx
    );
  });
  return successResponse("Password updated. Please sign in with your new password.");
}

// ---------- change password (signed in) ----------

export async function changeStaffPassword(userId, currentPassword, newPassword) {
  const user = await findUserByID(userId);
  if (!user?.passwordHash) return errorResponse("This account doesn't use a password.");
  if (!(await comparePassword(currentPassword, user.passwordHash))) {
    return errorResponse("Your current password is not correct.", { currentPassword: ["Not correct."] });
  }
  await updateUserRecord(userId, { passwordHash: await hashPassword(newPassword), passwordChangedAt: new Date() });
  return successResponse("Password changed. Please sign in again.");
}
