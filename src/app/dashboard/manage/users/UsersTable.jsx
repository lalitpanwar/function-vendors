"use client";

import DataTable from "@/components/shared/Table/DataTable";
import { DataTableFacetedFilter } from "@/components/shared/Table/DataTableFacetedFilter";
import { updateUsersActiveAction } from "@/actions/user/update-users-active.action";
import {
  userColumns,
  userActionsColumn,
  userRoleFilterOptions,
  userStatusFilterOptions,
} from "./columns";

const columns = [...userColumns, userActionsColumn];

const BULK_ACTIONS = [
  { value: "ACTIVATE", label: "Activate", variant: "default" },
  {
    value: "DEACTIVATE",
    label: "Deactivate",
    variant: "destructive",
    description: "They will no longer be able to sign in. You can reactivate them later.",
  },
];

export function UsersTable({ data }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="name"
      searchPlaceholder="Search users..."
      enableSelection
      getRowCanSelect={(row) => !row.isEmployee}
      bulkItemLabel="user"
      bulkActions={BULK_ACTIONS}
      onBulkAction={(action, rows) =>
        updateUsersActiveAction(rows.map((row) => row.id), action === "ACTIVATE")
      }
      filters={(table) => (
        <>
          <DataTableFacetedFilter
            column={table.getColumn("role")}
            title="Role"
            options={userRoleFilterOptions}
          />
          <DataTableFacetedFilter
            column={table.getColumn("status")}
            title="Status"
            options={userStatusFilterOptions}
          />
        </>
      )}
    />
  );
}
