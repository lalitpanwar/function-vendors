/**
 * -------------------------------
 * File: auth-token.repository.js
 *
 * Purpose: Database operations for AuthToken (email-verify and
 * password-reset links). Only token hashes are stored.
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function createAuthToken(data) {
  return prisma.authToken.create({ data });
}

export async function findAuthTokenByHash(tokenHash) {
  return prisma.authToken.findUnique({
    where: { tokenHash },
    include: { user: { select: { id: true, email: true, name: true, isActive: true } } },
  });
}

//Drop every unused link of one type for a user (new link / link used)
export async function deleteUnusedAuthTokens(userId, type, client = prisma) {
  return client.authToken.deleteMany({ where: { userId, type, usedAt: null } });
}

export async function markAuthTokenUsed(id, client = prisma) {
  return client.authToken.update({ where: { id }, data: { usedAt: new Date() } });
}
