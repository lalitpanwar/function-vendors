/**
 * ----------------------------------
 * File: assign-professional.action.js
 *
 * Purpose: reassign the staff member responsible for a professional —
 * single (professional page) or all of one employee's (employee page).
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/rbac";
import { ROUTES } from "@/lib/routes";
import { idSchema, parseArgs } from "@/validations/common/action-args.schema";
import { assignProfessional, reassignAllProfessionals } from "@/services/professional/assign-professional.service";
import { logProfessionalActivity } from "@/services/professional/professional-activity.service";

export async function assignProfessionalAction(professionalId, employeeId) {
  const denied = await requirePermission("MANAGE_PROFESSIONALS");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ professionalId: idSchema, employeeId: idSchema.nullable() }), {
    professionalId,
    employeeId,
  });
  if (invalid) return invalid;

  const result = await assignProfessional(professionalId, employeeId);

  if (result.success) {
    const { fromName, toName } = result.data;
    await logProfessionalActivity(
      professionalId,
      "ASSIGNED",
      `Assigned to ${toName ?? "nobody"} (was ${fromName ?? "unassigned"})`
    );
    revalidatePath(ROUTES.manage.professionalDetail(professionalId));
    revalidatePath(ROUTES.manage.professionals);
  }

  return result;
}

export async function reassignAllProfessionalsAction(fromEmployeeId, toEmployeeId) {
  const denied = await requirePermission("MANAGE_PROFESSIONALS");
  if (denied) return denied;

  const { denied: invalid } = parseArgs(z.object({ fromEmployeeId: idSchema, toEmployeeId: idSchema }), {
    fromEmployeeId,
    toEmployeeId,
  });
  if (invalid) return invalid;

  const result = await reassignAllProfessionals(fromEmployeeId, toEmployeeId);

  if (result.success) {
    const { professionalIds, fromName, toName } = result.data;
    await Promise.all(
      professionalIds.map((id) =>
        logProfessionalActivity(id, "ASSIGNED", `Assigned to ${toName} (moved from ${fromName ?? "unknown"})`)
      )
    );
    revalidatePath(ROUTES.manage.employeeDetail(fromEmployeeId));
    revalidatePath(ROUTES.manage.employeeDetail(toEmployeeId));
    revalidatePath(ROUTES.manage.professionals);
  }

  return result;
}
