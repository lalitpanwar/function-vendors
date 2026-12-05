"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Check, ExternalLink, Loader2, MoreHorizontal, Pencil, Phone, Plus, X } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

import { quickChangeVendorAction } from "@/actions/vendor/vendor.actions";
import DataTable from "@/components/shared/Table/DataTable";
import { DataTableColumnHeader } from "@/components/shared/Table/DataTableColumnHeader";
import { DataTableFacetedFilter } from "@/components/shared/Table/DataTableFacetedFilter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";

export type VendorRow = {
  id: string;
  slug: string;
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
  avatar: string | null;
  photoCount: number;
};

type Perms = { canApprove: boolean; canVerify: boolean };

const STATUS_STYLE = {
  APPROVED: { label: "Live", className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" },
  PENDING: { label: "Pending approval", className: "bg-amber-500/15 text-amber-700 dark:text-amber-400" },
  REJECTED: { label: "Rejected", className: "bg-red-500/10 text-red-700 dark:text-red-400" },
} as const;

const TABS = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending approval" },
  { value: "APPROVED", label: "Live" },
  { value: "REJECTED", label: "Rejected" },
] as const;

const header = (title: string) =>
  function HeaderCell({ column }: { column: unknown }) {
    return <DataTableColumnHeader column={column} title={title} />;
  };

function initials(name: string) {
  return name.replace(/^demo\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

function RowActions({ row, perms }: { row: VendorRow; perms: Perms }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  function run(change: Parameters<typeof quickChangeVendorAction>[1]) {
    startTransition(async () => {
      const result = await quickChangeVendorAction(row.id, change);
      if (result.success) {
        toast.success(result.message);
        setRejecting(false);
        setReason("");
        router.refresh();
      } else toast.error(result.message);
    });
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      {pending && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
      {perms.canApprove && row.status !== "APPROVED" && (
        <Button size="sm" disabled={pending} onClick={() => run({ type: "approve" })} className="h-8 bg-emerald-600 text-white hover:bg-emerald-700">
          <Check className="size-3.5" /> Approve
        </Button>
      )}
      {perms.canApprove && row.status === "PENDING" && (
        <Button size="sm" variant="outline" disabled={pending} onClick={() => setRejecting(true)} className="h-8">
          <X className="size-3.5" /> Reject
        </Button>
      )}
      {row.canEdit && (
        <Button asChild size="sm" variant="outline" className="h-8">
          <Link href={ROUTES.manage.vendorDetail(row.id)}>
            <Pencil className="size-3.5" /> Edit
          </Link>
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" className="size-8" aria-label="More actions">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <a href={`tel:+91${row.phone}`}><Phone className="size-4" /> Call {row.phone}</a>
          </DropdownMenuItem>
          {row.status === "APPROVED" && (
            <DropdownMenuItem asChild>
              <a href={`/vendor/${row.slug}`} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" /> View on site</a>
            </DropdownMenuItem>
          )}
          {perms.canApprove && row.status === "APPROVED" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setRejecting(true)}>
                <X className="size-4" /> Reject / take offline
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={rejecting} onOpenChange={setRejecting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject {row.name}?</DialogTitle>
            <DialogDescription>Write the reason so the person who added the vendor can fix it.</DialogDescription>
          </DialogHeader>
          <Input value={reason} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReason(e.target.value)} placeholder="e.g. phone number is wrong" autoFocus />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejecting(false)}>Cancel</Button>
            <Button variant="destructive" disabled={pending} onClick={() => run({ type: "reject", reason })}>Reject</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VerifiedCell({ row, canVerify }: { row: VendorRow; canVerify: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  if (!canVerify) {
    return row.verified ? <BadgeCheck className="size-4 text-emerald-600" aria-label="Verified" /> : <span className="text-muted-foreground">-</span>;
  }
  return (
    <Switch
      checked={row.verified}
      disabled={pending}
      aria-label="Verified"
      onCheckedChange={(value: boolean) =>
        startTransition(async () => {
          const result = await quickChangeVendorAction(row.id, { type: "verified", value });
          if (result.success) router.refresh();
          else toast.error(result.message);
        })
      }
    />
  );
}

function buildColumns(perms: Perms): ColumnDef<VendorRow>[] {
  return [
    {
      accessorKey: "name",
      header: header("Vendor"),
      cell: ({ row }) => {
        const v = row.original;
        return (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-10">
              {v.avatar && <AvatarImage src={v.avatar} alt="" />}
              <AvatarFallback className="text-xs font-semibold">{initials(v.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium">{v.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {v.category} · {v.area}
                {v.photoCount === 0 && <span className="ml-1.5 text-amber-600">· no photo</span>}
              </p>
            </div>
          </div>
        );
      },
    },
    { accessorKey: "category", header: header("Category"), filterFn: "arrIncludesSome", enableHiding: true },
    { accessorKey: "area", header: header("Area"), filterFn: "arrIncludesSome" },
    {
      accessorKey: "phone",
      header: header("Phone"),
      cell: ({ row }) => (
        <a href={`tel:+91${row.original.phone}`} className="inline-flex items-center gap-1.5 text-sm hover:underline">
          <Phone className="size-3.5 text-muted-foreground" />
          {row.original.phone}
        </a>
      ),
    },
    {
      accessorKey: "status",
      header: header("Status"),
      cell: ({ row }) => {
        const style = STATUS_STYLE[row.original.status];
        return <Badge variant="outline" className={cn("border-transparent", style.className)}>{style.label}</Badge>;
      },
      filterFn: "arrIncludesSome",
    },
    {
      accessorKey: "verified",
      header: header("Verified"),
      cell: ({ row }) => <VerifiedCell row={row.original} canVerify={perms.canVerify} />,
    },
    { accessorKey: "rates", header: header("Rates"), cell: ({ row }) => <span className="tabular-nums">{row.original.rates}</span> },
    { accessorKey: "updated", header: header("Updated") },
    { id: "actions", header: () => null, cell: ({ row }) => <RowActions row={row.original} perms={perms} />, enableSorting: false, enableHiding: false },
  ];
}

const options = <T extends string>(values: T[], label: (value: T) => string) => values.map((value) => ({ value: label(value), label: label(value) }));

export function VendorsTable({ data, canApprove, canVerify }: { data: VendorRow[] } & Perms) {
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>(canApprove && data.some((r) => r.status === "PENDING") ? "PENDING" : "ALL");
  const columns = buildColumns({ canApprove, canVerify });
  const counts = { ALL: data.length, PENDING: 0, APPROVED: 0, REJECTED: 0 };
  for (const row of data) counts[row.status]++;
  const rows = tab === "ALL" ? data : data.filter((row) => row.status === tab);

  return (
    <div className="space-y-4">
      <Tabs value={tab} onValueChange={(value: string) => setTab(value as typeof tab)}>
        <TabsList>
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="gap-2 px-3">
              {t.label}
              <Badge variant={t.value === "PENDING" && counts.PENDING > 0 ? "default" : "secondary"} className="h-4 min-w-4 px-1 text-[10px] tabular-nums">
                {counts[t.value]}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <DataTable
        columns={columns}
        data={rows}
        searchKey="name"
        searchPlaceholder="Search by name..."
        initialColumnVisibility={{ category: false, area: false, updated: false }}
        actions={
          <Button asChild size="sm">
            <Link href={ROUTES.manage.vendorNew}>
              <Plus className="size-4" /> New vendor
            </Link>
          </Button>
        }
        filters={(table: { getColumn: (id: string) => unknown }) => (
          <>
            <DataTableFacetedFilter column={table.getColumn("category")} title="Category" options={options(CATEGORIES, (v) => CATEGORY_META[v].label)} />
            <DataTableFacetedFilter column={table.getColumn("area")} title="Area" options={options(AREAS, (v) => AREA_META[v].label)} />
          </>
        )}
      />
    </div>
  );
}
