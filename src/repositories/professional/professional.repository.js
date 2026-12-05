/**
 * -----------------------------------
 * File: professional.repository.js
 *
 * Purpose: Database operation for Professional.(database se data lana ya save karna)
 *
 * RESPONSIBILITIES:
 * - Find Last Professional Code
 * - Find Professional by user id
 * - Find Professional by id (full detail, for the detail/verification page)
 * - Find Professionals List
 * - Create New Professional
 * - Update Professional's basic profile fields (bio, experience)
 * - Update Professional's verification status
 *
 * NOTE: No business logic here.
 * -----------------------------------
 */

import prisma from "@/lib/prisma";

//Find Last Professional Code (for sequential PRF000001, PRF000002, ... generation)
export async function findLastProfessionalCode() {
  return prisma.professional.findFirst({
    orderBy: {
      professionalCode: "desc",
    },
    select: {
      professionalCode: true,
    },
  });
}

//Find Professional by User Id
export async function findProfessionalByUserId(userId) {
  return prisma.professional.findUnique({
    where: { userId },
  });
}

// Professionals currently assigned to any of these staff users (by User id) —
// used to block terminating an employee who still owns profiles.
export async function findProfessionalsAssignedToUsers(userIds) {
  return prisma.professional.findMany({
    where: { assignedEmployee: { userId: { in: userIds } } },
    select: {
      professionalCode: true,
      user: { select: { name: true } },
      assignedEmployee: { select: { user: { select: { name: true } } } },
    },
    orderBy: { professionalCode: "asc" },
  });
}

//Find Professionals (for lists)
export async function findProfessionals() {
  return prisma.professional.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      user: true,
      createdByEmployee: { include: { user: { select: { name: true } } } },
      assignedEmployee: { include: { user: { select: { name: true } } } },
      professions: { include: { profession: true } },
      serviceAreas: {
        where: { isActive: true },
        include: { city: true, state: true, locality: true },
      },
      // Only whether one exists — for the "profile incomplete" check.
      address: { select: { id: true } },
    },
  });
}

//Find Professional by Id (full detail, for the detail/verification page)
export async function findProfessionalById(id) {
  return prisma.professional.findUnique({
    where: { id },
    include: {
      user: true,
      createdByEmployee: { include: { user: { select: { name: true } } } },
      assignedEmployee: { include: { user: { select: { name: true } } } },
      verifiedBy: { include: { user: { select: { name: true } } } },
      address: { include: { state: true, city: true, locality: true } },
      professions: { include: { profession: true } },
      services: { include: { service: true } },
      serviceAreas: { include: { state: true, city: true, locality: true } },
      // All photos, hidden ones too — this is the staff/owner view.
      gallery: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: { id: true, fileUrl: true, title: true, width: true, height: true, bytes: true, isActive: true, sortOrder: true },
      },
    },
  });
}

//Create New Professional
export async function createProfessional(data, client = prisma) {
  return client.professional.create({
    data,
  });
}

//Update Professional's basic profile fields (bio, experience)
export async function updateProfessionalProfile(id, data, client = prisma) {
  return client.professional.update({
    where: { id },
    data,
  });
}

//Update Professional's verification status (ACTIVE/REJECTED, by a Verifier)
export async function updateProfessionalVerification(id, data, client = prisma) {
  return client.professional.update({
    where: { id },
    data,
  });
}

//Update Professional's ongoing status (post-verification: Reactivate/Suspend/Block)
export async function updateProfessionalStatus(id, status, client = prisma) {
  return client.professional.update({
    where: { id },
    data: { status },
  });
}

//Assign (or unassign, with null) the staff member responsible for a professional
export async function updateProfessionalAssignment(id, assignedEmployeeId, client = prisma) {
  return client.professional.update({
    where: { id },
    data: { assignedEmployeeId },
  });
}

//Every professional currently assigned to one employee (for moving them all)
export async function findProfessionalIdsAssignedTo(employeeId) {
  return prisma.professional.findMany({
    where: { assignedEmployeeId: employeeId },
    select: { id: true },
  });
}

export async function moveProfessionalAssignments(fromEmployeeId, toEmployeeId, client = prisma) {
  return client.professional.updateMany({
    where: { assignedEmployeeId: fromEmployeeId },
    data: { assignedEmployeeId: toEmployeeId },
  });
}
