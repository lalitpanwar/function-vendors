/**
 * -------------------------------
 * File: employee-area.repository.js
 *
 * Purpose: Database operations for EmployeeArea (which
 * states/cities/localities an employee covers).
 *
 * RESPONSIBILITIES:
 * - Find Areas assigned to an Employee
 * - Replace assigned Areas (delete all, re-create from the given list)
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findEmployeeAreas(employeeId) {
  return prisma.employeeArea.findMany({
    where: { employeeId },
    include: { state: true, city: true, locality: true },
  });
}

//Replace all assigned areas with the given list in one go
export async function setEmployeeAreas(employeeId, areas, client = prisma) {
  await client.employeeArea.deleteMany({ where: { employeeId } });

  if (areas.length === 0) return [];

  await client.employeeArea.createMany({
    data: areas.map((area) => ({
      employeeId,
      stateId: area.stateId,
      cityId: area.cityId ?? null,
      localityId: area.localityId ?? null,
    })),
  });

  return client.employeeArea.findMany({
    where: { employeeId },
    include: { state: true, city: true, locality: true },
  });
}
