"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";

import DataTable from "@/components/shared/Table/DataTable";
import { DataTableDateRangeFilter } from "@/components/shared/Table/DataTableDateRangeFilter";
import { DataTableFacetedFilter } from "@/components/shared/Table/DataTableFacetedFilter";
import { DataTableNumberRangeFilter } from "@/components/shared/Table/DataTableNumberRangeFilter";
import { cn } from "@/lib/utils";
import { professionalColumns, professionalActionsColumn, professionalStatusFilterOptions } from "./columns";
import { ProfessionalCardGrid } from "./ProfessionalCardGrid";

const columns = [...professionalColumns, professionalActionsColumn];

const VIEWS = [
  { value: "table", label: "Table", icon: List },
  { value: "grid", label: "Cards", icon: LayoutGrid },
];

function toOptions(values) {
  return [...new Set(values)].sort().map((value) => ({ label: value, value }));
}

function ViewToggle({ view, onChange }) {
  return (
    <div role="group" aria-label="View" className="inline-flex h-8 items-center rounded-lg border p-0.5">
      {VIEWS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={view === value}
          onClick={() => onChange(value)}
          className={cn(
            "inline-flex h-full items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors",
            view === value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Icon className="size-3.5" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}

/** Professionals list with a Table / Cards switch — filters apply to both views. */
export function ProfessionalsTable({ data }) {
  const [view, setView] = useState("table");

  const professionOptions = useMemo(
    () => toOptions(data.map((row) => row.profession).filter((v) => v && v !== "-")),
    [data]
  );
  const areaOptions = useMemo(() => toOptions(data.flatMap((row) => row.areaCities)), [data]);

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="name"
      searchPlaceholder="Search professionals..."
      view={view}
      renderGrid={(rows) => <ProfessionalCardGrid rows={rows} />}
      // Column visibility only means something in the table view.
      enableViewOptions={view === "table"}
      actions={<ViewToggle view={view} onChange={setView} />}
      filters={(table) => (
        <>
          <DataTableFacetedFilter
            column={table.getColumn("status")}
            title="Status"
            options={professionalStatusFilterOptions}
          />
          <DataTableFacetedFilter
            column={table.getColumn("profession")}
            title="Profession"
            options={professionOptions}
          />
          <DataTableFacetedFilter
            column={table.getColumn("areaCities")}
            title="Area"
            options={areaOptions}
          />
          <DataTableDateRangeFilter column={table.getColumn("createdAtRaw")} title="Joined" />
          <DataTableNumberRangeFilter column={table.getColumn("experience")} title="Experience" unit="yrs" />
        </>
      )}
    />
  );
}
