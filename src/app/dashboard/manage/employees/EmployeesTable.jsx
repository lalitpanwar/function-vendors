"use client";

import DataTable from "@/components/shared/Table/DataTable";
import { DataTableFacetedFilter } from "@/components/shared/Table/DataTableFacetedFilter";
import { updateEmployeesStatusAction } from "@/actions/office-user/update-employee-status.action";
import {
  employeeColumns,
  employeeActionsColumn,
  employeeRoleFilterOptions,
  employeeStatusFilterOptions,
} from "./columns";

const columns = [...employeeColumns, employeeActionsColumn];

const BULK_ACTIONS = [
  { value: "ACTIVE", label: "Activate", variant: "default" },
  {
    value: "ON_LEAVE",
    label: "Mark On Leave",
    variant: "destructive",
    description:
      "They will be unable to sign in while on leave. Their role stays assigned.",
  },
  {
    value: "SUSPENDED",
    label: "Suspend",
    variant: "destructive",
    description: "They will be unable to sign in until reactivated. Their role stays assigned.",
  },
  {
    value: "TERMINATED",
    label: "Terminate",
    variant: "destructive",
    description:
      "They will lose their role and be unable to sign in. Their employee record is kept for history.",
  },
];

export function EmployeesTable({ data }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="name"
      searchPlaceholder="Search employees..."
      enableSelection
      bulkItemLabel="employee"
      bulkActions={BULK_ACTIONS}
      onBulkAction={(status, rows) =>
        updateEmployeesStatusAction(rows.map((row) => row.userId), status)
      }
      filters={(table) => (
        <>
          <DataTableFacetedFilter
            column={table.getColumn("role")}
            title="Role"
            options={employeeRoleFilterOptions}
          />
          <DataTableFacetedFilter
            column={table.getColumn("status")}
            title="Status"
            options={employeeStatusFilterOptions}
          />
        </>
      )}
    />
  );
}
