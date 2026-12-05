/**
 * -------------------------------------
 * File: rbac.js
 *
 * Purpose: fine-grained PERMISSION checks (distinct from lib/permissions.js,
 * which holds role-array constants/helpers safe to import into Client
 * Components for UI hints).
 *
 * This file is SERVER-ONLY — it calls auth() and hits the database. Never
 * import it from a "use client" file; that's exactly why it isn't merged
 * into lib/permissions.js.
 * -------------------------------------
 */

import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { errorResponse } from "@/lib/apiResponse";
import { findPermissionCodesForRoles, roleCodesHavePermission } from "@/repositories/role/role-permission.repository";
import { findUserAccess } from "@/repositories/user/user.repository";

/**
 * The signed-in user's account, role codes and permission codes as they are
 * in the DATABASE right now — not the copy baked into the JWT at sign-in.
 * A terminated/suspended employee (User.isActive = false, staff role
 * removed) loses every permission on their very next request instead of
 * keeping access until the token expires.
 *
 * One query, memoised per request with React cache() — the shell, the page
 * guard and every permission check in a request share it (the DB is remote,
 * so each extra round trip is ~150ms+).
 */
export const getLiveAccess = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return { user: null, roles: [], permissions: [] };
  const user = await findUserAccess(session.user.id);
  if (!user?.isActive) return { user, roles: [], permissions: [] };
  // Password changed/reset after this session started → it's no longer valid.
  if (user.passwordChangedAt && (session.user.signedInAt ?? 0) < user.passwordChangedAt.getTime()) {
    return { user: null, roles: [], permissions: [], expired: true };
  }

  const activeRoles = user.roles.map((userRole) => userRole.role).filter((role) => role.isActive);
  const permissions = new Set(
    activeRoles.flatMap((role) =>
      role.permissions.filter((rp) => rp.permission.isActive).map((rp) => rp.permission.code)
    )
  );
  return { user, roles: activeRoles.map((role) => role.code), permissions: [...permissions] };
});

/** Live role codes of the signed-in user (see getLiveAccess). */
export async function getLiveRoles() {
  return (await getLiveAccess()).roles;
}

//Does the signed-in user (live roles) have this Permission? No extra query.
export async function currentUserHasPermission(permissionCode) {
  return (await getLiveAccess()).permissions.includes(permissionCode);
}

//Does this set of role codes grant a given Permission?
export async function hasPermission(roles = [], permissionCode) {
  if (!roles || roles.length === 0) return false;
  return roleCodesHavePermission(roles, permissionCode);
}

//Every Permission code this set of role codes has — for gating nav-item visibility.
export async function getPermissionCodes(roles = []) {
  if (!roles || roles.length === 0) return [];
  return findPermissionCodesForRoles(roles);
}

/**
 * Call at the top of a Server Action. Returns an errorResponse to
 * immediately `return` if the signed-in user lacks the permission, or
 * `null` if they may proceed.
 *
 * @example
 *   const denied = await requirePermission("MANAGE_EMPLOYEES");
 *   if (denied) return denied;
 */
export async function requirePermission(permissionCode) {
  const allowed = await currentUserHasPermission(permissionCode);
  if (!allowed) {
    return errorResponse("You don't have permission to do this.");
  }
  return null;
}

/**
 * Call at the top of a /manage page (Server Component). Sends a staff
 * member without any of the given permissions back to the overview — the
 * nav already hides the link, this stops them opening the URL directly.
 *
 * @example
 *   await requirePagePermission("MANAGE_EMPLOYEES");
 *   await requirePagePermission(["MANAGE_PROFESSIONALS", "VERIFY_PROFESSIONALS"]);
 */
export async function requirePagePermission(permissionCodes) {
  const codes = Array.isArray(permissionCodes) ? permissionCodes : [permissionCodes];
  const { permissions } = await getLiveAccess();
  if (codes.some((code) => permissions.includes(code))) return;
  redirect("/dashboard/manage/overview?denied=1");
}
