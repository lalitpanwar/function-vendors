"use client";

import { DataTableColumnHeader } from "@/components/shared/Table/DataTableColumnHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { UserRowActions } from "./UserRowActions";

export const userColumns = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Avatar>
          {row.original.avatarUrl ? (
            <AvatarImage src={row.original.avatarUrl} alt={row.original.name} />
          ) : null}
          <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
        </Avatar>
        <span className="font-medium">{row.original.name}</span>
      </div>
    ),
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
    accessorKey: "status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
    filterFn: "arrIncludesSome",
  },
];

export const userRoleFilterOptions = [
  { label: "Super Admin", value: "Super Admin" },
  { label: "Admin", value: "Admin" },
  { label: "Executive", value: "Executive" },
  { label: "Verifier", value: "Verifier" },
  { label: "Professional", value: "Professional" },
  { label: "Customer", value: "Customer" },
  { label: "No role", value: "No role" },
];

export const userStatusFilterOptions = [
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
];

/** Only used where row-level actions make sense (the full Users page), not preview widgets. */
export const userActionsColumn = {
  id: "actions",
  cell: ({ row }) => <UserRowActions user={row.original} />,
};
