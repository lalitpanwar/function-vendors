"use client";

import { useMemo } from "react";

import DataTable from "@/components/shared/Table/DataTable";
import { DataTableDateRangeFilter } from "@/components/shared/Table/DataTableDateRangeFilter";
import { DataTableFacetedFilter } from "@/components/shared/Table/DataTableFacetedFilter";
import {
  leadColumns,
  leadStatusFilterOptions,
  leadSourceFilterOptions,
  leadContactMethodFilterOptions,
} from "./columns";

function toOptions(values) {
  return [...new Set(values)].sort().map((value) => ({ label: value, value }));
}

export function LeadsTable({ data }) {
  const professionOptions = useMemo(
    () => toOptions(data.map((row) => row.profession).filter((v) => v && v !== "-")),
    [data]
  );

  return (
    <DataTable
      columns={leadColumns}
      data={data}
      searchKey="customerName"
      searchPlaceholder="Search by customer name..."
      filters={(table) => (
        <>
          <DataTableFacetedFilter column={table.getColumn("status")} title="Status" options={leadStatusFilterOptions} />
          <DataTableFacetedFilter column={table.getColumn("profession")} title="Profession" options={professionOptions} />
          <DataTableFacetedFilter column={table.getColumn("source")} title="Source" options={leadSourceFilterOptions} />
          <DataTableFacetedFilter
            column={table.getColumn("contactMethod")}
            title="Contact Method"
            options={leadContactMethodFilterOptions}
          />
          <DataTableDateRangeFilter column={table.getColumn("createdAtRaw")} title="Created" />
        </>
      )}
    />
  );
}
