"use client";

import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * DataTableDateRangeFilter
 *
 * "Between two dates" filter for a DataTable column. Pair with a column
 * whose `filterFn` reads `filterValue` as `{ from?: Date, to?: Date }` and
 * compares against a raw Date/timestamp cell value.
 *
 * @param {import("@tanstack/react-table").Column} column
 * @param {string} title
 */
export function DataTableDateRangeFilter({ column, title }) {
  const range = column?.getFilterValue();

  const label =
    range?.from && range?.to
      ? `${range.from.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${range.to.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
      : range?.from
        ? `From ${range.from.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
        : title;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="border-dashed">
          <CalendarIcon className="h-4 w-4" />
          {label}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          numberOfMonths={2}
          selected={range}
          onSelect={(next) => column?.setFilterValue(next?.from ? next : undefined)}
        />
        {range?.from && (
          <div className="flex justify-end border-t p-2">
            <Button variant="ghost" size="sm" onClick={() => column?.setFilterValue(undefined)}>
              Clear
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

/** filterFn: expects the column's raw value to be a Date (or date-parseable). */
export function dateRangeFilterFn(row, columnId, filterValue) {
  if (!filterValue?.from) return true;

  const value = new Date(row.getValue(columnId));
  const from = new Date(filterValue.from);
  from.setHours(0, 0, 0, 0);

  const to = filterValue.to ? new Date(filterValue.to) : new Date(filterValue.from);
  to.setHours(23, 59, 59, 999);

  return value >= from && value <= to;
}
