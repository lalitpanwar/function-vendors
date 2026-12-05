/**
 * ----------------------------------
 * File: update-employee-profile.service.js
 *
 * Purpose: edit an employee's basic profile (name/phone/email/joiningDate/manager)
 *
 * RESPONSIBILITIES:
 * - Validate Employee Exists
 * - Phone/Email Exists (excluding this employee's own user)
 * - Manager can't be the employee themselves
 * - Only staff holding the ASSIGN_MANAGER permission may change the manager
 * - Update User + Employee (one transaction)
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { isManagerEligible } from "@/lib/permissions";
import { hasPermission } from "@/lib/rbac";
import { findUserByEmail, findUserByPhone, updateUserRecord } from "@/repositories/user/user.repository";
import { findEmployeeById, updateEmployeeDetails } from "@/repositories/employee/employee.repository";

export async function updateEmployeeBasicInfo(employeeId, data, actingRoles = []) {
  const employee = await findEmployeeById(employeeId);
  if (!employee) {
    return errorResponse("Employee not found.");
  }

  const nextManagerId = data.managerId || null;
  const managerIsChanging = nextManagerId !== employee.managerId;

  if (managerIsChanging) {
    if (!(await hasPermission(actingRoles, "ASSIGN_MANAGER"))) {
      return errorResponse("You don't have permission to change an employee's manager.", {
        managerId: ["You don't have permission to change this."],
      });
    }

    if (nextManagerId === employeeId) {
      return errorResponse("An employee can't be their own manager.", {
        managerId: ["Select a different manager."],
      });
    }

    if (nextManagerId) {
      const manager = await findEmployeeById(nextManagerId);
      const managerRoleCodes = manager?.user?.roles?.map((userRole) => userRole.role.code) || [];
      if (!manager || !isManagerEligible(managerRoleCodes)) {
        return errorResponse("Selected employee isn't eligible to be a manager.", {
          managerId: ["Choose an Admin or Executive."],
        });
      }
    }
  }

  const phoneOwner = await findUserByPhone(data.phone);
  if (phoneOwner && phoneOwner.id !== employee.userId) {
    return errorResponse("Phone number already exists.", {
      phone: ["Phone number already exists"],
    });
  }

  const emailOwner = await findUserByEmail(data.email);
  if (emailOwner && emailOwner.id !== employee.userId) {
    return errorResponse("Email already exists.", {
      email: ["Email already exists."],
    });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const emailChanged = (employee.user?.email ?? "").toLowerCase() !== (data.email ?? "").toLowerCase();
    await updateUserRecord(
      employee.userId,
      // A new address has to be verified again.
      { name: data.name, phone: data.phone, email: data.email, ...(emailChanged && { emailVerifiedAt: null }) },
      tx
    );

    return updateEmployeeDetails(
      employeeId,
      { joiningDate: new Date(data.joiningDate), managerId: nextManagerId },
      tx
    );
  });

  return successResponse("Profile updated.", {
    ...updated,
    userId: employee.userId,
    emailChanged: (employee.user?.email ?? "").toLowerCase() !== (data.email ?? "").toLowerCase(),
  });
}
