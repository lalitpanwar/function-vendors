/**
 * -------------------------------------
 * File: permissions.js
 *
 * Purpose: role-eligibility checks — as opposed to src/lib/rbac.js, which
 * checks "is this specific action allowed" via the real
 * Permission/RolePermission system. Safe to import into Client Components
 * (no DB access, no auth()).
 * -------------------------------------
 */

// Roles that may be given access to the admin panel.
export const STAFF_ROLE_CODES = ["SUPER_ADMIN", "ADMIN", "EXECUTIVE", "VERIFIER"];
