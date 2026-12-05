/**
 * Search + Filters + bulk actions dropdown (when rows are selected)
 */
"use client";

import { useState, useTransition } from "react";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SearchInput } from "@/components/shared/search";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

export function DataTableToolbar({
  table,
  searchKey,
  searchPlaceholder = "Search...",
  filters,
  actions,
  bulkActions = [],
  onBulkAction,
  bulkItemLabel = "item",
}) {
  const [pendingAction, setPendingAction] = useState(null);
  const [isPending, startTransition] = useTransition();

  const value = searchKey
    ? table.getColumn(searchKey)?.getFilterValue() ?? ""
    : "";

  const hasBulkActions = onBulkAction && bulkActions.length > 0;
  const selectedRows = hasBulkActions ? table.getFilteredSelectedRowModel().rows : [];
  const selectedCount = selectedRows.length;

  function handleConfirm() {
    startTransition(async () => {
      const result = await onBulkAction(pendingAction.value, selectedRows.map((row) => row.original));

      if (result?.success !== false) {
        toast.success(
          result?.message || `${selectedCount} ${bulkItemLabel} updated.`
        );
        table.resetRowSelection();
        setPendingAction(null);
      } else {
        toast.error(result?.message || "Something went wrong.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
      {/* Left */}
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {searchKey && (
          <SearchInput
            value={value}
            placeholder={searchPlaceholder}
            onChange={(value) =>
              table
                .getColumn(searchKey)
                ?.setFilterValue(value)
            }
          />
        )}

        {typeof filters === "function" ? filters(table) : filters}

        {value && (
          <Button
            variant="ghost"
            onClick={() => {
              table
                .getColumn(searchKey)
                ?.setFilterValue("");
            }}
          >
            Reset
          </Button>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {selectedCount > 0 && (
          <>
            <span className="text-sm text-muted-foreground">
              {selectedCount} selected
            </span>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" disabled={isPending}>
                  Actions
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {bulkActions.map((action) => (
                  <DropdownMenuItem
                    key={action.value}
                    variant={action.variant === "destructive" ? "destructive" : undefined}
                    onClick={() => setPendingAction(action)}
                  >
                    {action.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <ConfirmDialog
              open={!!pendingAction}
              onOpenChange={(open) => !open && setPendingAction(null)}
              title={
                pendingAction
                  ? `${pendingAction.label} ${selectedCount} ${bulkItemLabel}${selectedCount === 1 ? "" : "s"}?`
                  : undefined
              }
              description={pendingAction?.description}
              confirmLabel={pendingAction?.label ?? "Continue"}
              variant={pendingAction?.variant ?? "destructive"}
              onConfirm={handleConfirm}
            />
          </>
        )}

        {actions}
      </div>
    </div>
  );
}
