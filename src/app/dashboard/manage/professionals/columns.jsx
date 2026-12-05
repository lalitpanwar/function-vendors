"use client";

import Link from "next/link";

import { DataTableColumnHeader } from "@/components/shared/Table/DataTableColumnHeader";
import { dateRangeFilterFn } from "@/components/shared/Table/DataTableDateRangeFilter";
import { numberRangeFilterFn } from "@/components/shared/Table/DataTableNumberRangeFilter";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { ProfessionalRowActions } from "./ProfessionalRowActions";
import { ROUTES } from "@/lib/routes";
import { NewBadge } from "@/components/shared/NewBadge";

export const professionalColumns = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
    cell: ({ row }) => (
      <Link
        href={ROUTES.manage.professionalDetail(row.original.id)}
        className="flex items-center gap-2 hover:underline"
      >
        <Avatar>
          {row.original.avatarUrl ? (
            <AvatarImage src={row.original.avatarUrl} alt={row.original.name} />
          ) : null}
          <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-1.5 font-medium">
            {row.original.name}
            {row.original.isNew && <NewBadge />}
          </div>
          <div className="text-xs text-muted-foreground">{row.original.professionalCode}</div>
        </div>
      </Link>
    ),
  },
  {
    accessorKey: "phone",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Phone" />,
  },
  {
    accessorKey: "email",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
  },
  {
    accessorKey: "experience",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Experience" />,
    cell: ({ row }) =>
      row.original.experience != null ? `${row.original.experience} yrs` : "-",
    filterFn: numberRangeFilterFn,
  },
  {
    accessorKey: "profession",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Profession" />,
    filterFn: "arrIncludesSome",
  },
  {
    accessorKey: "areaCities",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Area" />,
    cell: ({ row }) => row.original.area,
    filterFn: "arrIncludesSome",
    enableSorting: false,
  },
  {
    accessorKey: "assignedTo",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Assigned To" />,
  },
  {
    accessorKey: "createdAtRaw",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Joined" />,
    cell: ({ row }) => row.original.createdAt,
    filterFn: dateRangeFilterFn,
  },
  {
    accessorKey: "status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => (
      <div className="space-y-1">
        <StatusBadge status={row.original.status} />
        {row.original.missing?.length > 0 && (
          <p className="max-w-40 text-xs leading-snug text-muted-foreground">Missing: {row.original.missing.join(", ")}</p>
        )}
      </div>
    ),
    filterFn: "arrIncludesSome",
  },
];

export const professionalActionsColumn = {
  id: "actions",
  cell: ({ row }) => <ProfessionalRowActions professional={row.original} />,
};

export const professionalStatusFilterOptions = [
  { label: "Incomplete", value: "Incomplete" },
  { label: "Pending", value: "Pending" },
  { label: "Active", value: "Active" },
  { label: "Rejected", value: "Rejected" },
  { label: "Suspended", value: "Suspended" },
  { label: "Blocked", value: "Blocked" },
];
