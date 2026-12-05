/**
 * -------------------------------
 * File: role.repository.js
 * 
 * Purpose: Database operations for role.(assign role)
 * 
 * RESPONSIBILITIES:
 * - Find Role by ID
 * - Find Role by Code(SUPER_ADMIN/ADMIN/EMPLOYEE/VERIFIER)
 * - Get Active Roles
 * 
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

//Find Role by ID

export async function findRoleById(id){
    return prisma.role.findUnique({
        where: { id },
    });
}

//Find Role by Code
export async function findRoleByCode(code){
    return prisma.role.findUnique({
        where: { code },
    })
}

//Get Active Roles
export async function getActiveRoles(){
    return prisma.role.findMany({
        where: {
            isActive: true,
        },
        orderBy: {
            sortOrder: "asc",
        }
    })
}

//Get All Roles (active + inactive), with how many users hold each one and
//which Permissions each has
export async function findAllRoles(){
    return prisma.role.findMany({
        include: {
            _count: { select: { users: true } },
            permissions: { select: { permissionId: true } },
        },
        orderBy: {
            sortOrder: "asc",
        },
    });
}

export async function createRole(data){
    return prisma.role.create({ data });
}

export async function updateRole(id, data){
    return prisma.role.update({ where: { id }, data });
}

export async function setRoleActive(id, isActive){
    return prisma.role.update({ where: { id }, data: { isActive } });
}