/**
 * -------------------------------------
 * File: own-user.js
 *
 * Purpose: authorization for a signed-in user editing THEIR OWN basic
 * account fields (name/email/phone — all live on User, shared by every
 * account type: staff and professional alike). No Permission table and no
 * Employee/Professional lookup involved — just "is this you".
 *
 * Server-only — calls auth().
 * -------------------------------------
 */

import { auth } from "@/auth";
import { errorResponse } from "@/lib/apiResponse";

/**
 * Call at the top of a self-service Server Action. Returns an errorResponse
 * to `return` if the signed-in user isn't `userId`, or `null` if allowed.
 *
 * @example
 *   const denied = await requireOwnUser(userId);
 *   if (denied) return denied;
 */
export async function requireOwnUser(userId) {
  const session = await auth();
  if (!session?.user?.id || session.user.id !== userId) {
    return errorResponse("You can only edit your own profile.");
  }
  return null;
}
