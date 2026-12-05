"use client";

import DataTable from "@/components/shared/Table/DataTable";
import { DataTableFacetedFilter } from "@/components/shared/Table/DataTableFacetedFilter";
import { managerColumns, managerRoleFilterOptions } from "./columns";

export function ManagersTable({ data }) {
  return (
    <DataTable
      columns={managerColumns}
      data={data}
      searchKey="name"
      searchPlaceholder="Search managers..."
      filters={(table) => (
        <DataTableFacetedFilter
          column={table.getColumn("role")}
          title="Role"
          options={managerRoleFilterOptions}
        />
      )}
    />
  );
}
