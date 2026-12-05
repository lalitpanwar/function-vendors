/**
 * ------------------------------
 * File: office.authorize.js
 * 
 * Purpose: Authorize Office Staff Login(Admin, Employee, Verifier etc.)
 * 
 * Roles:
 * - Super Admin
 * - Admin
 * - Verifier
 * - Employee
 * 
 * NOTE:
 * Business Logic will be Added Later.
 * ------------------------------
 */

import { authenticateOfficeUser } from "@/services/auth/office-login.service";


export async function authorizeOfficeLogin(credentials){

    const {email, password} = credentials;

    const user = await authenticateOfficeUser(email, password);
if(!user){
    return null;
}
    return user;

}