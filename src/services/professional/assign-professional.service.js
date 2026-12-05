/**
 * ----------------------------------
 * File: assign-professional.service.js
 *
 * Purpose: change which staff member is responsible for a professional —
 * one profile at a time, or every profile of one employee at once (needed
 * before that employee can be terminated).
 *
 * RESPONSIBILITIES:
 * - Validate the professional / employees exist and the target is ACTIVE
 * - Update the assignment
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { findAssignableEmployees, findEmployeeById } from "@/repositories/employee/employee.repository";
import {
  findProfessionalById,
  findProfessionalIdsAssignedTo,
  moveProfessionalAssignments,
  updateProfessionalAssignment,
} from "@/repositories/professional/professional.repository";

/** Active staff for the assignment pickers: [{ id, name, employeeCode }] */
export async function getAssignableEmployees() {
  const employees = await findAssignableEmployees();
  return employees.map((e) => ({ id: e.id, name: e.user?.name || "Unnamed", employeeCode: e.employeeCode }));
}

export async function countProfessionalsAssignedTo(employeeId) {
  return (await findProfessionalIdsAssignedTo(employeeId)).length;
}

async function findActiveEmployee(employeeId) {
  const employee = await findEmployeeById(employeeId);
  if (!employee || employee.status !== "ACTIVE" || !employee.user?.isActive) return null;
  return employee;
}

/** @returns successResponse with { fromName, toName } for the activity log */
export async function assignProfessional(professionalId, employeeId) {
  const professional = await findProfessionalById(professionalId);
  if (!professional) {
    return errorResponse("Professional not found.");
  }
  if (professional.assignedEmployeeId === employeeId) {
    return errorResponse("Already assigned to this person.");
  }

  let target = null;
  if (employeeId) {
    target = await findActiveEmployee(employeeId);
    if (!target) return errorResponse("Pick an active employee.");
  }

  await updateProfessionalAssignment(professionalId, employeeId);
  const toName = target?.user?.name ?? null;
  return successResponse(toName ? `Assigned to ${toName}.` : "Professional unassigned.", {
    fromName: professional.assignedEmployee?.user?.name ?? null,
    toName,
  });
}

/** Move every professional of `fromEmployeeId` to `toEmployeeId`. */
export async function reassignAllProfessionals(fromEmployeeId, toEmployeeId) {
  if (fromEmployeeId === toEmployeeId) {
    return errorResponse("Pick a different employee.");
  }
  const [from, target] = await Promise.all([findEmployeeById(fromEmployeeId), findActiveEmployee(toEmployeeId)]);
  if (!from) return errorResponse("Employee not found.");
  if (!target) return errorResponse("Pick an active employee.");

  const moved = await findProfessionalIdsAssignedTo(fromEmployeeId);
  if (moved.length === 0) {
    return errorResponse("This employee has no professionals assigned.");
  }

  await prisma.$transaction((tx) => moveProfessionalAssignments(fromEmployeeId, toEmployeeId, tx));

  return successResponse(`${moved.length} professional${moved.length === 1 ? "" : "s"} moved to ${target.user?.name}.`, {
    professionalIds: moved.map((p) => p.id),
    fromName: from.user?.name ?? null,
    toName: target.user?.name ?? null,
  });
}
