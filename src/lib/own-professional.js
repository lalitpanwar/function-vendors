/**
 * -------------------------------------
 * File: own-professional.js
 *
 * Purpose: authorization for a Professional acting on THEIR OWN record —
 * distinct from src/lib/rbac.js, which is for staff acting on other
 * people's records via /manage. No Permission table involved here; a
 * professional either owns the record or doesn't.
 *
 * Server-only — calls auth() and hits the database.
 * -------------------------------------
 */

import { auth } from "@/auth";
import { errorResponse } from "@/lib/apiResponse";
import { findProfessionalByUserId } from "@/repositories/professional/professional.repository";

//The signed-in user's own Professional record, or null if they don't have one.
export async function getOwnProfessional() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return findProfessionalByUserId(session.user.id);
}

/**
 * Call at the top of a self-service Server Action. Returns an errorResponse
 * to `return` if the signed-in user isn't a professional, or doesn't own
 * `professionalId` (which the client passed — never trust it blindly, since
 * the client-side form components are shared with the staff-editing UI).
 * Returns the owned professional record if allowed.
 *
 * @example
 *   const owned = await requireOwnProfessional(professionalId);
 *   if (owned.denied) return owned.denied;
 *   // owned.professional is now available
 */
export async function requireOwnProfessional(professionalId) {
  const professional = await getOwnProfessional();
  if (!professional || professional.id !== professionalId) {
    return { denied: errorResponse("You can only edit your own profile."), professional: null };
  }
  // A blocked account keeps its (old) JWT until it expires — refuse edits
  // here so blocking takes effect immediately, not at the next sign-in.
  if (professional.status === "BLOCKED") {
    return { denied: errorResponse("This account has been blocked. Please contact Hathodi support."), professional: null };
  }
  return { denied: null, professional };
}
