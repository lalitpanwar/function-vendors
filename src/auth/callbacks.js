/**
 * -------------------------------------------
 * File callback.js
 *
 * Purpose: Auth.js JWT & Session Callbacks
 *
 * RESPONSIBILITIES:
 * - Store user data in JWT
 * - Store role codes in JWT (only re-fetched at sign-in)
 * - Expose user data + roles in session
 * -------------------------------------------
 */

import { findRolesByUserId } from "@/repositories/user-role/user-role.repository";

export const callbacks = {
  async jwt({ token, user }) {
    if (user) {
      token.id = user.id;
      token.name = user.name;
      token.email = user.email;
      token.phone = user.phone;
      // When THIS sign-in happened. Unlike the JWT's own iat it's never
      // refreshed, so a password change can invalidate older sessions.
      token.signedInAt = Date.now();

      const userRoles = await findRolesByUserId(user.id);
      token.roles = userRoles.map((userRole) => userRole.role.code);
    }

    return token;
  },

  async session({ session, token }) {
    session.user = {
      id: token.id,
      name: token.name,
      email: token.email,
      phone: token.phone,
      roles: token.roles ?? [],
      signedInAt: token.signedInAt ?? 0,
    };
    return session;
  },
};
