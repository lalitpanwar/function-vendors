import { currentUserHasPermission, requirePagePermission } from "@/lib/rbac";
import { PageSection } from "@/components/shared/PageSection";
import { EmptyState } from "@/components/shared/EmptyState";
import { getAllEmployees } from "@/services/office-user/get-all-employees.service";
import { BriefcaseBusiness } from "lucide-react";
import { EmployeesTable } from "./EmployeesTable";
import { formatEmployeeRow } from "./format-employee";
import { AddEmployeeDialog } from "@/components/employees/AddEmployeeDialog";

export default async function EmployeesPage() {
  await requirePagePermission("MANAGE_EMPLOYEES");

  const employees = await getAllEmployees();
  const rows = employees.map(formatEmployeeRow);
  const canAssignManager = await currentUserHasPermission("ASSIGN_MANAGER");

  return (
    <PageSection
      title="Employees"
      description="Manage office staff accounts"
      action={<AddEmployeeDialog employees={employees} canAssignManager={canAssignManager} />}
    >
      {employees.length === 0 ? (
        <EmptyState
          icon={<BriefcaseBusiness className="size-5" />}
          title="No employees found"
          description="Employees you add will show up here."
        />
      ) : (
        <EmployeesTable data={rows} />
      )}
    </PageSection>
  );
}
