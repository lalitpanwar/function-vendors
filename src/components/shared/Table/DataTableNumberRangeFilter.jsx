"use client";

import { useState } from "react";
import { PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * DataTableNumberRangeFilter
 *
 * "Between two numbers" filter for a DataTable column. Pair with a column
 * whose `filterFn` reads `filterValue` as `{ min?: number, max?: number }`
 * and compares against a numeric cell value.
 *
 * @param {import("@tanstack/react-table").Column} column
 * @param {string} title
 * @param {string} [unit] - appended to the trigger label, e.g. "yrs"
 */
export function DataTableNumberRangeFilter({ column, title, unit = "" }) {
  const range = column?.getFilterValue();
  const [draft, setDraft] = useState({ min: range?.min ?? "", max: range?.max ?? "" });

  const label =
    range?.min != null || range?.max != null
      ? `${range?.min ?? "0"}–${range?.max ?? "∞"}${unit ? ` ${unit}` : ""}`
      : title;

  function apply() {
    const min = draft.min === "" ? undefined : Number(draft.min);
    const max = draft.max === "" ? undefined : Number(draft.max);
    column?.setFilterValue(min == null && max == null ? undefined : { min, max });
  }

  function clear() {
    setDraft({ min: "", max: "" });
    column?.setFilterValue(undefined);
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="border-dashed">
          <PlusCircle className="h-4 w-4" />
          {label}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-56 space-y-3 p-3" align="start">
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor={`${title}-min`} className="text-xs">Min</Label>
            <Input
              id={`${title}-min`}
              type="number"
              min="0"
              value={draft.min}
              onChange={(e) => setDraft((prev) => ({ ...prev, min: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor={`${title}-max`} className="text-xs">Max</Label>
            <Input
              id={`${title}-max`}
              type="number"
              min="0"
              value={draft.max}
              onChange={(e) => setDraft((prev) => ({ ...prev, max: e.target.value }))}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={clear}>
            Clear
          </Button>
          <Button size="sm" onClick={apply}>
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** filterFn: expects the column's raw value to be a number (nullable). */
export function numberRangeFilterFn(row, columnId, filterValue) {
  if (!filterValue) return true;

  const value = row.getValue(columnId);
  if (value == null) return false;

  if (filterValue.min != null && value < filterValue.min) return false;
  if (filterValue.max != null && value > filterValue.max) return false;
  return true;
}
