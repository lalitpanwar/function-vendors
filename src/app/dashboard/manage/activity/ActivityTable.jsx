"use client";

import { useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";

import DataTable from "@/components/shared/Table/DataTable";
import { DataTableColumnHeader } from "@/components/shared/Table/DataTableColumnHeader";
import { DataTableDateRangeFilter, dateRangeFilterFn } from "@/components/shared/Table/DataTableDateRangeFilter";
import { DataTableFacetedFilter } from "@/components/shared/Table/DataTableFacetedFilter";
import { ActorBadge } from "@/components/professionals/ActivityTimeline";
import { ACTIVITY_ACTOR_LABEL } from "@/data/professional-activity";
import { ROUTES } from "@/lib/routes";

const columns = [
  {
    accessorKey: "createdAtRaw",
    header: ({ column }) => <DataTableColumnHeader column={column} title="When" />,
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {format(new Date(row.original.createdAtRaw), "d MMM yy, h:mm a")}
      </span>
    ),
    filterFn: dateRangeFilterFn,
  },
  {
    accessorKey: "actorName",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Who" />,
    cell: ({ row }) => (
      <div className="flex flex-col items-start gap-1">
        <span className="font-medium">{row.original.actorName}</span>
        <ActorBadge type={row.original.actorType} />
      </div>
    ),
    filterFn: "arrIncludesSome",
  },
  {
    accessorKey: "actorType",
    header: "Type",
    filterFn: "arrIncludesSome",
    enableHiding: false,
  },
  {
    accessorKey: "professional",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Professional" />,
    cell: ({ row }) => (
      <Link href={ROUTES.manage.professionalDetail(row.original.professionalId)} className="hover:underline">
        <div className="font-medium">{row.original.professionalName}</div>
        <div className="text-xs text-muted-foreground">{row.original.professionalCode}</div>
      </Link>
    ),
  },
  {
    accessorKey: "action",
    header: ({ column }) => <DataTableColumnHeader column={column} title="What" />,
    cell: ({ row }) => <span className="whitespace-nowrap">{row.original.action}</span>,
    filterFn: "arrIncludesSome",
  },
  {
    accessorKey: "summary",
    header: "Details",
    cell: ({ row }) => <p className="max-w-md text-sm break-words whitespace-normal text-muted-foreground">{row.original.summary}</p>,
    enableSorting: false,
  },
];

const ACTOR_TYPE_OPTIONS = Object.entries(ACTIVITY_ACTOR_LABEL).map(([value, label]) => ({ value, label }));

function toOptions(values) {
  return [...new Set(values)].sort().map((value) => ({ label: value, value }));
}

export function ActivityTable({ data }) {
  const actorOptions = useMemo(() => toOptions(data.map((row) => row.actorName)), [data]);
  const actionOptions = useMemo(() => toOptions(data.map((row) => row.action)), [data]);

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="professional"
      searchPlaceholder="Search professional name or code..."
      initialColumnVisibility={{ actorType: false }}
      filters={(table) => (
        <>
          <DataTableFacetedFilter column={table.getColumn("actorName")} title="Who" options={actorOptions} />
          <DataTableFacetedFilter column={table.getColumn("actorType")} title="Staff / Professional" options={ACTOR_TYPE_OPTIONS} />
          <DataTableFacetedFilter column={table.getColumn("action")} title="What" options={actionOptions} />
          <DataTableDateRangeFilter column={table.getColumn("createdAtRaw")} title="When" />
        </>
      )}
    />
  );
}
