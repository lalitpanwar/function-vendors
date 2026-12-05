/**
 * ----------------------------------
 * File: get-all-users.service.js
 *
 * Purpose: show all users
 *
 * RESPONSIBILITIES:
 * - display all users
 *  - check empty
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
import { findUsers } from "@/repositories/user/user.repository";

export async function getAllUsers(){
return await findUsers();
}