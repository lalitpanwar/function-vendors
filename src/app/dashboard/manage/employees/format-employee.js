import { EMPLOYEE_STATUS_LABEL } from "@/data/employee-status";

/** Flattens a Prisma Employee (with its `user` relation) into a table-friendly row. */
export function formatEmployeeRow(employee) {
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
    status: EMPLOYEE_STATUS_LABEL[employee.status] ?? employee.status,
    statusCode: employee.status,
    joiningDate: new Date(employee.joiningDate).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
  };
}
