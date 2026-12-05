"use client";

import { useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTableToolbar } from "./DataTableToolbar";
import { DataTablePagination } from "./DataTablePagination";
import { DataTableViewOptions } from "./DataTableViewOptions";

const SELECT_COLUMN = {
  id: "select",
  header: ({ table }) => (
    <Checkbox
      checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
      onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
      aria-label="Select all"
    />
  ),
  cell: ({ row }) => (
    <Checkbox
      checked={row.getIsSelected()}
      disabled={!row.getCanSelect()}
      onCheckedChange={(value) => row.toggleSelected(!!value)}
      aria-label="Select row"
      onClick={(e) => e.stopPropagation()}
    />
  ),
  enableSorting: false,
  enableHiding: false,
};

/**
 * Self-contained data table: sorting, column filtering, pagination and
 * column visibility are all wired up. Pass `searchKey` to enable the
 * toolbar's search box, `filters`/`actions` to slot extra controls into it.
 *
 * Pass `enableSelection` to get a checkbox column; combine with
 * `bulkActions` (an array of `{ value, label, description?, variant? }`)
 * and `onBulkAction(value, selectedRowsOriginal)` to get an "Actions"
 * dropdown in the toolbar once at least one row is checked — each option
 * is confirmed (via ConfirmDialog) before `onBulkAction` fires.
 *
 * `getRowCanSelect(row.original) => boolean` opts individual rows out of
 * selection (checkbox disabled) — e.g. rows that are actually managed from
 * a different page and shouldn't be bulk-actioned from this one.
 *
 * `view="grid"` + `renderGrid(rowsOriginal)` swaps the table body for a
 * caller-rendered card grid — search, filters, sorting and pagination keep
 * working because the same filtered/paginated rows are handed over.
 */
export default function DataTable({
  columns,
  data,
  searchKey,
  searchPlaceholder,
  filters,
  actions,
  enablePagination = true,
  enableViewOptions = true,
  enableSelection = false,
  bulkActions,
  onBulkAction,
  bulkItemLabel = "item",
  getRowId = (row) => row.id,
  getRowCanSelect,
  view = "table",
  renderGrid,
  // e.g. { someFilterOnlyColumn: false } — hidden but still filterable.
  initialColumnVisibility = {},
}) {
  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);
  const [columnVisibility, setColumnVisibility] = useState(initialColumnVisibility);
  const [rowSelection, setRowSelection] = useState({});

  const tableColumns = enableSelection ? [SELECT_COLUMN, ...columns] : columns;

  const table = useReactTable({
    data,
    columns: tableColumns,
    getRowId,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
    enableRowSelection: getRowCanSelect ? (row) => enableSelection && getRowCanSelect(row.original) : enableSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
  });

  const toolbarActions = enableViewOptions ? (
    <>
      {actions}
      <DataTableViewOptions table={table} />
    </>
  ) : (
    actions
  );

  return (
    <div className="space-y-4">
      {(searchKey || filters || toolbarActions) && (
        <DataTableToolbar
          table={table}
          searchKey={searchKey}
          searchPlaceholder={searchPlaceholder}
          filters={filters}
          actions={toolbarActions}
          bulkActions={bulkActions}
          onBulkAction={enableSelection ? onBulkAction : undefined}
          bulkItemLabel={bulkItemLabel}
        />
      )}

      {view === "grid" && renderGrid ? (
        table.getRowModel().rows.length ? (
          renderGrid(table.getRowModel().rows.map((row) => row.original))
        ) : (
          <p className="rounded-xl py-12 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
            No results.
          </p>
        )
      ) : (
        <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={tableColumns.length} className="h-32 text-center text-sm text-muted-foreground">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {enablePagination && <DataTablePagination table={table} />}
    </div>
  );
}
