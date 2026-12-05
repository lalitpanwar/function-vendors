/**
 * ----------------------------------
 * File: otp.service.js
 *
 * Purpose: generate/verify phone OTPs
 *
 * RESPONSIBILITIES:
 * - Generate a 6-digit code, hash + store it
 * - Verify a submitted code against the latest active one for that phone
 *
 * NOTE:
 * No real SMS gateway is wired up yet — generateOtp() returns the plain
 * code so the login form can show it, but ONLY where lib/otp-delivery.js
 * allows that (local development / a private hidden deployment). On a live
 * site it refuses and creates no code. To add real SMS: send `code` here
 * (and stop returning it) — nothing else would need to change.
 *
 * No Prisma queries here.
 * ----------------------------------
 */

import { randomInt } from "node:crypto";

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { canShowOtpOnScreen } from "@/lib/otp-delivery";
import { comparePassword, hashPassword } from "@/lib/bcrypt";
import {
  countOtpsSince,
  createOtp,
  findLatestActiveOtp,
  incrementOtpAttempts,
  markOtpUsed,
} from "@/repositories/otp/otp.repository";

const OTP_TTL_MINUTES = 5;
const MAX_ATTEMPTS = 5;

// Send limits — stop one phone being flooded and one device mass-creating
// accounts (stored in the Otp table, so they survive restarts).
const PHONE_WINDOW_MINUTES = 10;
const MAX_SENDS_PER_PHONE = 3;
const IP_WINDOW_MINUTES = 60;
const MAX_SENDS_PER_IP = 15;

// Cryptographically secure (Math.random is predictable and must not make a login code).
function generateSixDigitCode() {
  return String(randomInt(100000, 1000000));
}

/**
 * @param {{ ipAddress?: string, userAgent?: string }} [client] - who asked
 *   (see src/lib/request-ip.js); used for the per-IP limit and abuse tracking
 */
export async function generateOtp(phone, purpose, client = {}) {
  // No SMS gateway: showing the code on screen is only safe on a private deployment.
  if (!canShowOtpOnScreen()) {
    return errorResponse("Phone verification isn't available yet. Please try again later.");
  }

  const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60 * 1000);

  const sentToPhone = await countOtpsSince({ phone, since: minutesAgo(PHONE_WINDOW_MINUTES) });
  if (sentToPhone >= MAX_SENDS_PER_PHONE) {
    return errorResponse(`Too many OTP requests for this number. Please try again in ${PHONE_WINDOW_MINUTES} minutes.`);
  }
  if (client.ipAddress && client.ipAddress !== "unknown") {
    const sentFromIp = await countOtpsSince({ ipAddress: client.ipAddress, since: minutesAgo(IP_WINDOW_MINUTES) });
    if (sentFromIp >= MAX_SENDS_PER_IP) {
      return errorResponse("Too many OTP requests from this device. Please try again later.");
    }
  }

  const code = generateSixDigitCode();
  const otpHash = await hashPassword(code);

  await createOtp({
    phone,
    otpHash,
    purpose,
    expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
    ipAddress: client.ipAddress ?? null,
    userAgent: client.userAgent ?? null,
  });

  return successResponse("OTP generated.", { code });
}

export async function verifyOtp(phone, code, purpose) {
  const otp = await findLatestActiveOtp(phone, purpose);
  if (!otp) {
    return errorResponse("OTP expired or not found. Please request a new one.");
  }

  if (otp.attempts >= MAX_ATTEMPTS) {
    return errorResponse("Too many incorrect attempts. Please request a new OTP.");
  }

  const isValid = await comparePassword(code, otp.otpHash);
  if (!isValid) {
    await incrementOtpAttempts(otp.id);
    return errorResponse("Incorrect OTP.");
  }

  await markOtpUsed(otp.id);
  return successResponse("OTP verified.");
}
