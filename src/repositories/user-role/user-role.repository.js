/**
 * -------------------------------
 * File: user-role.repository.js
 * 
 * Type: Mapping Table
 * Purpose: Database operations for user role.
 * 
 * RESPONSIBILITIES:
 * - Assign Role to User
 * - Find User Role 
 * - Get Active Roles
 * 
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

//Assign Role to User
export async function createUserRole(data, client = prisma){
  return client.userRole.create({
     data,
  });

}

//Find All Roles for a User (with Role details)
export async function findRolesByUserId(userId){
    return prisma.userRole.findMany({
        where: { userId },
        include: {
            role: true,
        },
    });
}

//Remove roles matching the given role codes from one or more users (e.g. on
//termination — only strips the staff role(s), leaves any unrelated role,
//like PROFESSIONAL, intact). Accepts a single userId or an array (bulk).
export async function deleteUserRolesByCode(userIds, roleCodes, client = prisma){
    const ids = Array.isArray(userIds) ? userIds : [userIds];
    return client.userRole.deleteMany({
        where: {
            userId: { in: ids },
            role: { code: { in: roleCodes } },
        },
    });
}

//Find User Role
export async function findUserRole(userId, roleId){
    return prisma.userRole.findUnique({
        where: {
            userId_roleId: {
                userId,
                roleId,
            }
        }
    })
}

//Get Users by Role
export async function getUserByRole(roleId){
    return prisma.userRole.findMany({
             where: {
                roleId: roleId,
             },
             orderBy: {
                "roleId": "desc",
             }
    });

}