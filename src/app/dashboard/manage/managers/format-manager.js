import { EMPLOYEE_STATUS_LABEL } from "@/data/employee-status";

/** Flattens a Prisma Employee (with `user`/`_count.teamMembers`) into a table-friendly row. */
export function formatManagerRow(employee) {
  return {
    id: employee.id,
    userId: employee.userId,
    name: employee.user?.name || "Unnamed",
    avatarUrl: employee.user?.avatarUrl || null,
    email: employee.user?.email || "-",
    phone: employee.user?.phone,
    employeeCode: employee.employeeCode,
    role: employee.user?.roles?.length
      ? employee.user.roles.map((userRole) => userRole.role.displayName).join(", ")
      : "No role",
    teamSize: employee._count?.teamMembers ?? 0,
    status: EMPLOYEE_STATUS_LABEL[employee.status] ?? employee.status,
    statusCode: employee.status,
  };
}
