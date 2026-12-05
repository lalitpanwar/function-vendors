/**
 * -------------------------------
 * File: user.repository.js
 * 
 * Purpose: Database operations for User.(databse se data lana ya save karna)
 * 
 * RESPONSIBILITIES:
 * - Find User by ID
 * - Find User by Email
 * - Find User by Phone
 * - Find Users
 * - Create New User
 * - Update User
 * - Delete User
 * 
 * NOTE: No business logic here.
 * -------------------------------
 */
import prisma from "@/lib/prisma";

//Find User by ID
export async function findUserByID(id){
    return prisma.user.findUnique({
        where:{ id },
    });

}

//Find User by Email
export async function findUserByEmail(email){

    return prisma.user.findUnique({
        where: { email },
    });
}

//Find User by Phone
export async function findUserByPhone(phone){
    return prisma.user.findUnique({
        where: { phone },
    });
}

//Find Users
export async function findUsers(){
    return prisma.user.findMany({
        orderBy: {
            createdAt: "desc",
        },
        include: { //role dusri table se include kar rahe hai
            roles: {
                include: {
                    role: true,
                }
            },
        }
    })
}
// Create User Record
export async function createUserRecord(data, client = prisma){
    return client.user.create({
        data,
    })
}

//Update User Record
export async function updateUserRecord(id, data, client = prisma){
    return client.user.update({
        where: { id },
        data,
    })
}

//Update Users' Active Flag (bulk)
export async function updateUsersActiveFlag(ids, isActive, client = prisma){
    return client.user.updateMany({
        where: { id: { in: ids } },
        data: { isActive },
    })
}
//User + active role codes + every active Permission code they grant — one
//query (relationJoins), used once per request for auth/permission checks.
export async function findUserAccess(id){
    return prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            phone: true,
            avatarUrl: true,
            isActive: true,
            passwordChangedAt: true,
            roles: {
                select: {
                    role: {
                        select: {
                            code: true,
                            isActive: true,
                            permissions: {
                                select: { permission: { select: { code: true, isActive: true } } },
                            },
                        },
                    },
                },
            },
        },
    });
}

//Mark the phone as verified (after a successful OTP login) — no-op if already set
export async function markPhoneVerified(id){
    return prisma.user.updateMany({
        where: { id, phoneVerified: false },
        data: { phoneVerified: true },
    });
}

//User + their roles (with Role details) — for profile pages
export async function findUserWithRoles(id){
    return prisma.user.findUnique({
        where: { id },
        include: { roles: { include: { role: true } } },
    });
}
