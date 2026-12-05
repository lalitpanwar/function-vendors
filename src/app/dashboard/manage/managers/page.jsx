import { PageSection } from "@/components/shared/PageSection";
import { EmptyState } from "@/components/shared/EmptyState";
import { getAllManagers } from "@/services/office-user/get-all-managers.service";
import { UserCog } from "lucide-react";
import { ManagersTable } from "./ManagersTable";
import { formatManagerRow } from "./format-manager";
import { requirePagePermission } from "@/lib/rbac";

export default async function ManagersPage() {
  await requirePagePermission("MANAGE_EMPLOYEES");

  const managers = await getAllManagers();
  const rows = managers.map(formatManagerRow);

  return (
    <PageSection title="Managers" description="Employees eligible to lead a team (Admin/Executive)">
      {managers.length === 0 ? (
        <EmptyState
          icon={<UserCog className="size-5" />}
          title="No managers found"
          description="Employees with the Admin or Executive role will show up here."
        />
      ) : (
        <ManagersTable data={rows} />
      )}
    </PageSection>
  );
}
