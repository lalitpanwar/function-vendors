import { PageSection } from "@/components/shared/PageSection";
import { EmptyState } from "@/components/shared/EmptyState";
import { getAllUsers } from "@/services/user/get-all-users.service"
import { Users as UsersIcon } from "lucide-react";
import { UsersTable } from "./UsersTable";
import { formatUserRow } from "./format-user";
import { requirePagePermission } from "@/lib/rbac";

export default async function UsersPage() {
  await requirePagePermission("MANAGE_USERS");

  const users = await getAllUsers();
  const rows = users.map(formatUserRow);

  return (
    <PageSection title="Users" description="Manage All Users">
      {users.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No users found"
          description="Users created via Employees or Professionals will show up here."
        />
      ) : (
        <UsersTable data={rows} />
      )}
    </PageSection>
  );
}
