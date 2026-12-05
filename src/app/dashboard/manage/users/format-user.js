/**
 * Flattens a Prisma User (with `roles: UserRole[]` -> `role: Role`) into
 * the plain, table-friendly row shape used by the Users list and the
 * dashboard's recent-users widget.
 */
export function formatUserRow(user) {
  return {
    id: user.id,
    name: user.name || "Unnamed",
    avatarUrl: user.avatarUrl || null,
    phone: user.phone,
    role: user.roles?.length
      ? user.roles.map((userRole) => userRole.role.displayName).join(", ")
      : "No role",
    status: user.isActive ? "Active" : "Inactive",
    isEmployee: !!user.employee,
  };
}
