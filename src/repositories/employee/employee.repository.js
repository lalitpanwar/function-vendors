/**
 * -------------------------------
 * File: employee.repository.js
 * 
 * Purpose: Database operations for Employee.(databse se data lana ya save karna)
 * 
 * RESPONSIBILITIES:
 * - Find Last Employee
 * - Find Employee by user id
 * - Find Employee by id (full detail, for the detail/edit page)
 * - Find Employee by Code
 * - create new employee
 * - Update Employee's own fields (joiningDate, managerId)
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

//Find Last Employee
export async function findLastEmployeeCode(){
    return prisma.employee.findFirst({
    orderBy: {
        employeeCode: "desc",
    },
    select: {
        employeeCode: true,
    }
    });
}

//Find Employee by User Id
export async function findEmployeeByUserID(userId){

    return prisma.employee.findUnique({
        where: {
         userId: userId,
        }
    });

}

//Find Employee by Id (full detail, for the detail/edit page)
export async function findEmployeeById(id){
    return prisma.employee.findUnique({
        where: { id },
        include: {
            user: {
                include: {
                    roles: {
                        include: {
                            role: true,
                        },
                    },
                },
            },
            manager: { include: { user: { select: { name: true } } } },
            teamMembers: {
                include: { user: { select: { name: true, avatarUrl: true } } },
                orderBy: { createdAt: "desc" },
            },
            assignedAreas: { include: { state: true, city: true, locality: true } },
        },
    });
}

//Find Employee by Code
export async function findEmployeebyCode(employeeCode){

    return prisma.employee.findUnique({
        where: {
            employeeCode,
        }
    });
}

//Create New Employee
export async function createEmployee(data, client = prisma){
    return client.employee.create({
        data,
    });
}

//Find Employees (for lists / manager selects)
export async function findEmployees(){
    return prisma.employee.findMany({
        orderBy: {
            createdAt: "desc",
        },
        include: {
            user: {
                include: {
                    roles: {
                        include: {
                            role: true,
                        },
                    },
                },
            },
        },
    });
}

//Find Employees whose role is one of the given codes, with their team size
//(used for the Managers list — which roles count as "manager" is a business
//decision, so the caller supplies the codes rather than this file deciding)
export async function findEmployeesByRoleCodes(roleCodes){
    return prisma.employee.findMany({
        where: {
            user: {
                roles: {
                    some: { role: { code: { in: roleCodes } } },
                },
            },
        },
        orderBy: { createdAt: "desc" },
        include: {
            user: {
                include: {
                    roles: {
                        include: {
                            role: true,
                        },
                    },
                },
            },
            _count: { select: { teamMembers: true } },
        },
    });
}

//Which of these userIds belong to an Employee (for excluding them from
//plain-user bulk actions, which don't know about Employee.status)
export async function findEmployeeUserIds(userIds){
    const employees = await prisma.employee.findMany({
        where: { userId: { in: userIds } },
        select: { userId: true },
    });
    return employees.map((employee) => employee.userId);
}

//Update Employee Status (ACTIVE/ON_LEAVE/SUSPENDED/TERMINATED)
export async function updateEmployeeStatus(userId, status, client = prisma){
    return client.employee.update({
        where: { userId },
        data: { status },
    });
}

//Update Employees' Status (bulk)
export async function updateEmployeesStatus(userIds, status, client = prisma){
    return client.employee.updateMany({
        where: { userId: { in: userIds } },
        data: { status },
    });
}

//Update Employee's own fields (joiningDate, managerId) — name/phone/email live on User
export async function updateEmployeeDetails(id, data, client = prisma){
    return client.employee.update({
        where: { id },
        data,
    });
}

//Record a successful staff sign-in
export async function touchEmployeeLastLogin(userId){
    return prisma.employee.updateMany({
        where: { userId },
        data: { lastLoginAt: new Date() },
    });
}

//Active staff who can be made responsible for a professional (pickers)
export async function findAssignableEmployees(){
    return prisma.employee.findMany({
        where: { status: "ACTIVE", user: { isActive: true } },
        orderBy: { user: { name: "asc" } },
        select: { id: true, employeeCode: true, user: { select: { name: true } } },
    });
}
