"use client";

import Link from "next/link";

import { DataTableColumnHeader } from "@/components/shared/Table/DataTableColumnHeader";
import { dateRangeFilterFn } from "@/components/shared/Table/DataTableDateRangeFilter";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ROUTES } from "@/lib/routes";

export const leadColumns = [
  {
    accessorKey: "customerName",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.customerName}</div>
        <div className="text-xs text-muted-foreground">{row.original.customerPhone}</div>
      </div>
    ),
  },
  {
    accessorKey: "professionalName",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Professional" />,
    cell: ({ row }) => (
      <Link href={ROUTES.manage.professionalDetail(row.original.professionalId)} className="hover:underline">
        <div className="font-medium">{row.original.professionalName}</div>
        <div className="text-xs text-muted-foreground">{row.original.professionalCode}</div>
      </Link>
    ),
  },
  {
    accessorKey: "profession",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Profession" />,
    filterFn: "arrIncludesSome",
  },
  {
    accessorKey: "service",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Service" />,
  },
  {
    accessorKey: "source",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Source" />,
    filterFn: "arrIncludesSome",
  },
  {
    accessorKey: "contactMethod",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Contact Method" />,
    filterFn: "arrIncludesSome",
  },
  {
    accessorKey: "status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
    filterFn: "arrIncludesSome",
  },
  {
    accessorKey: "createdAtRaw",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Created" />,
    cell: ({ row }) => row.original.createdAt,
    filterFn: dateRangeFilterFn,
  },
];

export const leadStatusFilterOptions = [
  { label: "Created", value: "Created" },
  { label: "Contacted", value: "Contacted" },
  { label: "Converted", value: "Converted" },
  { label: "Cancelled", value: "Cancelled" },
  { label: "Expired", value: "Expired" },
];

export const leadSourceFilterOptions = [
  { label: "Profile", value: "Profile" },
  { label: "Search", value: "Search" },
  { label: "Featured", value: "Featured" },
  { label: "Advertisement", value: "Advertisement" },
  { label: "Direct", value: "Direct" },
];

export const leadContactMethodFilterOptions = [
  { label: "Call Now", value: "Call Now" },
  { label: "Callback", value: "Callback" },
];
