/**
 * ----------------------------------
 * File: office-login.service.js
 *
 * Purpose: Authentication Office Staff Login
 *
 * Roles:
 * - Super Admin
 * - Admin
 * - Verifier
 * - Employee
 *
 * RESPONSIBILITIES:
 * - Find User by Email
 * - Verified Account Status
 * - Verified Password
 * - Return Authenticated User
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { comparePassword } from "@/lib/bcrypt";
import { findUserByEmail } from "@/repositories/user/user.repository";
import { touchEmployeeLastLogin } from "@/repositories/employee/employee.repository";

export async function authenticateOfficeUser(email, password) {
//Auth.js null ka mtlb authentication failed
    //Find User
    const user = await findUserByEmail(email);

    //User not Found
    if (!user) {
      return null;
    }
    //Account Inactive
    if (!user.isActive) {
      return null;
    }
    //Password not set
    if (!user.passwordHash) {
      return null;
    }

    //Verify Password
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return null;
    }

    // Authenticate Successful
    await touchEmployeeLastLogin(user.id);
    return user;

}
