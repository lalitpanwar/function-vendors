/**
 * ----------------------------------
 * File: employee.service.js
 *
 * Purpose: create new employee (office staff)
 *
 * RESPONSIBILITIES:
 * - Phone/Email Exists
 * - Hash Password
 * - Generate Employee Code
 * - Find the Requested Role (Admin, Executive or Verifier)
 * - Create User + Employee + Role Assignment (one transaction)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { hashPassword } from "@/lib/bcrypt";
import { isManagerEligible } from "@/lib/permissions";
import { hasPermission } from "@/lib/rbac";
import {
  createUserRecord,
  findUserByEmail,
  findUserByPhone,
} from "@/repositories/user/user.repository";
import {
  createEmployee,
  findEmployeeById,
  findLastEmployeeCode,
} from "@/repositories/employee/employee.repository";
import { createUserRole } from "@/repositories/user-role/user-role.repository";
import { findRoleByCode } from "@/repositories/role/role.repository";

//Roles that can be granted from the Add Employee form (SUPER_ADMIN is deliberately excluded)
export const CREATABLE_EMPLOYEE_ROLES = ["ADMIN", "EXECUTIVE", "VERIFIER"];

//Generate Next Employee Code (EMP0001, EMP0002, ...)
async function generateNextEmployeeCode() {
  const lastEmployee = await findLastEmployeeCode();

  const lastNumber = lastEmployee
    ? Number(lastEmployee.employeeCode.replace(/\D/g, ""))
    : 0;

  return `EMP${String(lastNumber + 1).padStart(4, "0")}`;
}

export async function createEmployeeAccount(data, actingRoles = []) {
  //Manager assignment is Admin/Super Admin-only, and the target must hold an eligible role
  if (data.managerId) {
    if (!(await hasPermission(actingRoles, "ASSIGN_MANAGER"))) {
      return errorResponse("You don't have permission to assign a manager.", {
        managerId: ["You don't have permission to set this."],
      });
    }

    const manager = await findEmployeeById(data.managerId);
    const managerRoleCodes = manager?.user?.roles?.map((userRole) => userRole.role.code) || [];
    if (!manager || !isManagerEligible(managerRoleCodes)) {
      return errorResponse("Selected employee isn't eligible to be a manager.", {
        managerId: ["Choose an Admin or Executive."],
      });
    }
  }

  //Phone Exists
  const phoneExists = await findUserByPhone(data.phone);
  if (phoneExists) {
    return errorResponse("Phone number already exists.", {
      phone: ["Phone number already exists"],
    });
  }

  //Email Exists
  const emailExists = await findUserByEmail(data.email);
  if (emailExists) {
    return errorResponse("Email already exists.", {
      email: ["Email already exists."],
    });
  }

  //Requested role must be one of the creatable tiers and must exist (seeded)
  if (!CREATABLE_EMPLOYEE_ROLES.includes(data.roleCode)) {
    return errorResponse("Invalid role selected.", {
      roleCode: ["Select a valid role."],
    });
  }

  const role = await findRoleByCode(data.roleCode);
  if (!role) {
    return errorResponse(`${data.roleCode} role not found. Please run the role seed first.`);
  }

  const hashedPassword = await hashPassword(data.password);
  const employeeCode = await generateNextEmployeeCode();

  //transaction : jab multiple tables ka data ek dusre se related ho ( yaha user -> employee -> userrole teeno ek hi employee k liye hai)
  // agar ek bhi query fail to sab rollback . kuch bhi partially( addha adhura) data insert nhi hota
  const employee = await prisma.$transaction(async (tx) => {
    const user = await createUserRecord(
      {
        name: data.name,
        phone: data.phone,
        email: data.email,
        passwordHash: hashedPassword,
        isActive: true,
        registrationSource: "ADMIN",
      },
      tx
    );

    const newEmployee = await createEmployee(
      {
        userId: user.id,
        employeeCode,
        joiningDate: new Date(data.joiningDate),
        managerId: data.managerId || null,
      },
      tx
    );

    await createUserRole(
      {
        userId: user.id,
        roleId: role.id,
      },
      tx
    );

    return newEmployee;
  });

  return successResponse("Employee created successfully.", employee);
}
