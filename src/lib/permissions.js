/**
 * -------------------------------------
 * File: permissions.js
 *
 * Purpose: role-eligibility checks — "which roles are allowed to hold X
 * position" — as opposed to src/lib/rbac.js, which checks "is this specific
 * action allowed" via the real Permission/RolePermission system. Safe to
 * import into Client Components (no DB access, no auth()).
 * -------------------------------------
 */

// Only employees holding one of these roles can be picked as a manager —
// Verifier is a document-review role, not a team-lead one.

export const MANAGER_ELIGIBLE_ROLES = ["ADMIN", "EXECUTIVE"];

export function isManagerEligible(roles = []) {
  return roles.some((role) => MANAGER_ELIGIBLE_ROLES.includes(role));
}
