/**
 * -------------------------------
 * File: otp.repository.js
 *
 * Purpose: Database operations for Otp (phone verification codes)
 *
 * RESPONSIBILITIES:
 * - Create an OTP request
 * - Find the latest unexpired, unused OTP for a phone+purpose
 * - Mark an OTP used / bump its failed-attempt count
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function createOtp(data) {
  return prisma.otp.create({ data });
}

export async function findLatestActiveOtp(phone, purpose) {
  return prisma.otp.findFirst({
    where: { phone, purpose, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
}

export async function markOtpUsed(id) {
  return prisma.otp.update({ where: { id }, data: { usedAt: new Date(), verifiedAt: new Date() } });
}

export async function incrementOtpAttempts(id) {
  return prisma.otp.update({ where: { id }, data: { attempts: { increment: 1 } } });
}

// How many OTPs were sent to a phone / from an IP since a point in time —
// for the send limits in otp.service.js.
export async function countOtpsSince({ phone, ipAddress, since }) {
  return prisma.otp.count({
    where: {
      createdAt: { gte: since },
      ...(phone && { phone }),
      ...(ipAddress && { ipAddress }),
    },
  });
}
