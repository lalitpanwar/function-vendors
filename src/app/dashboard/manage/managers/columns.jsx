"use client";

import Link from "next/link";

import { DataTableColumnHeader } from "@/components/shared/Table/DataTableColumnHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";

export const managerColumns = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
    cell: ({ row }) => (
      <Link
        href={ROUTES.manage.employeeDetail(row.original.id)}
        className="flex items-center gap-2 hover:underline"
      >
        <Avatar>
          {row.original.avatarUrl ? (
            <AvatarImage src={row.original.avatarUrl} alt={row.original.name} />
          ) : null}
          <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
        </Avatar>
        <div>
          <div className="font-medium">{row.original.name}</div>
          <div className="text-xs text-muted-foreground">{row.original.employeeCode}</div>
        </div>
      </Link>
    ),
  },
  {
    accessorKey: "email",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
  },
  {
    accessorKey: "phone",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Phone" />,
  },
  {
    accessorKey: "role",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
    filterFn: "arrIncludesSome",
  },
  {
    accessorKey: "teamSize",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Team Size" />,
    cell: ({ row }) => (
      <Badge variant="secondary" className="font-normal">
        {row.original.teamSize} {row.original.teamSize === 1 ? "member" : "members"}
      </Badge>
    ),
  },
  {
    accessorKey: "status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
    filterFn: "arrIncludesSome",
  },
];

export const managerRoleFilterOptions = [
  { label: "Admin", value: "Admin" },
  { label: "Executive", value: "Executive" },
];
