"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DataTableColumnHeader({
  column,
  title,
  className,
}) {
  if (!column.getCanSort()) {
    return (
      <div className={cn("px-2 font-semibold text-foreground", className)}>
        {title}
      </div>
    );
  }

  const sorted = column.getIsSorted();

  const Icon =
    sorted === "asc"
      ? ArrowUp
      : sorted === "desc"
      ? ArrowDown
      : ArrowUpDown;

  return (
    <Button
      variant="ghost"
      type="button"
      onClick={() => column.toggleSorting(sorted === "asc")}
      className={cn(
        "group h-8 px-2 hover:bg-muted",
        className
      )}
    >
      <span className="font-semibold">
        {title}
      </span>

      <Icon
        className={cn(
          "ml-2 h-4 w-4 transition-all",
          sorted
            ? "opacity-100"
            : "opacity-40 group-hover:opacity-100"
        )}
      />
    </Button>
  );
}