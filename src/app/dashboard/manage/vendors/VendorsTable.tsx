"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import DataTable from "@/components/shared/Table/DataTable";
import { DataTableColumnHeader } from "@/components/shared/Table/DataTableColumnHeader";
import { DataTableFacetedFilter } from "@/components/shared/Table/DataTableFacetedFilter";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ROUTES } from "@/lib/routes";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META, VENDOR_STATUSES, VENDOR_STATUS_META } from "@/lib/taxonomy";

export type VendorRow = {
  id: string;
  name: string;
  category: string;
  area: string;
  phone: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  verified: boolean;
  plan: string;
  rates: number;
  updated: string;
  canEdit: boolean;
};

// StatusBadge colours by these labels.
const BADGE_STATUS = { APPROVED: "Active", PENDING: "Pending", REJECTED: "Rejected" } as const;

const header = (title: string) =>
  function HeaderCell({ column }: { column: unknown }) {
    return <DataTableColumnHeader column={column} title={title} />;
  };

const columns: ColumnDef<VendorRow>[] = [
  {
    accessorKey: "name",
    header: header("Name"),
    cell: ({ row }) =>
      row.original.canEdit ? (
        <Link href={ROUTES.manage.vendorDetail(row.original.id)} className="font-medium hover:underline">
          {row.original.name}
        </Link>
      ) : (
        <span className="font-medium">{row.original.name}</span>
      ),
  },
  { accessorKey: "category", header: header("Category"), filterFn: "arrIncludesSome" },
  { accessorKey: "area", header: header("Area"), filterFn: "arrIncludesSome" },
  { accessorKey: "phone", header: header("Phone") },
  {
    accessorKey: "status",
    header: header("Status"),
    cell: ({ row }) => <StatusBadge status={BADGE_STATUS[row.original.status]} label={VENDOR_STATUS_META[row.original.status].label} />,
    filterFn: "arrIncludesSome",
  },
  {
    accessorKey: "verified",
    header: header("Verified"),
    cell: ({ row }) => (row.original.verified ? <Check className="size-4 text-emerald-600" aria-label="Verified" /> : <span className="text-muted-foreground">-</span>),
  },
  { accessorKey: "rates", header: header("Rates") },
  { accessorKey: "updated", header: header("Updated") },
];

const options = <T extends string>(values: T[], label: (value: T) => string) => values.map((value) => ({ value: label(value), label: label(value) }));

export function VendorsTable({ data }: { data: VendorRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="name"
      searchPlaceholder="Vendor dhundo..."
      actions={
        <Button asChild size="sm">
          <Link href={ROUTES.manage.vendorNew}>Naya vendor</Link>
        </Button>
      }
      filters={(table: { getColumn: (id: string) => unknown }) => (
        <>
          <DataTableFacetedFilter column={table.getColumn("category")} title="Category" options={options(CATEGORIES, (v) => CATEGORY_META[v].label)} />
          <DataTableFacetedFilter column={table.getColumn("area")} title="Area" options={options(AREAS, (v) => AREA_META[v].label)} />
          <DataTableFacetedFilter column={table.getColumn("status")} title="Status" options={options(VENDOR_STATUSES, (v) => v)} />
        </>
      )}
    />
  );
}
