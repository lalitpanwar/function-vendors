/**
 * -------------------------------------
 * File: role.js
 * Purpose: Which role codes belong to which area
 * -------------------------------------
 */

export const STAFF_ROLES = ["SUPER_ADMIN", "ADMIN", "EXECUTIVE", "VERIFIER"];
export const CUSTOMER_ROLES = ["CUSTOMER"];

export function isStaff(roles = []) {
  return roles.some((role) => STAFF_ROLES.includes(role));
}

export function isCustomer(roles = []) {
  return roles.some((role) => CUSTOMER_ROLES.includes(role));
}
