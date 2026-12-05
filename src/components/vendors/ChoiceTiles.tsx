"use client";

import type { ComponentType } from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export type TileOption<V extends string> = {
  value: V;
  label: string;
  hint?: string;
  icon?: ComponentType<{ className?: string }>;
};

/** Selectable tiles (one or many) with a check mark: easier to see and tap than small chips. */
export function ChoiceTiles<V extends string>({
  options,
  value,
  onChange,
  single = false,
  locked = [],
  className,
}: {
  options: TileOption<V>[];
  value: V[];
  onChange: (next: V[]) => void;
  single?: boolean;
  /** Always selected and cannot be switched off (shown with a small note). */
  locked?: V[];
  className?: string;
}) {
  const toggle = (option: V) => {
    if (locked.includes(option)) return;
    if (single) return onChange(value.includes(option) ? [] : [option]);
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);
  };

  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4", className)} role={single ? "radiogroup" : "group"}>
      {options.map((option) => {
        const isLocked = locked.includes(option.value);
        const selected = value.includes(option.value) || isLocked;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role={single ? "radio" : undefined}
            aria-checked={single ? selected : undefined}
            aria-pressed={single ? undefined : selected}
            onClick={() => toggle(option.value)}
            aria-disabled={isLocked || undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-xl border bg-card p-3 text-left transition-all",
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              selected ? "border-emerald-500 bg-emerald-50 shadow-sm ring-1 ring-emerald-500 dark:bg-emerald-500/10" : "hover:border-emerald-500/40 hover:bg-muted/50",
            )}
          >
            {Icon && (
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", selected ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground")}>
                <Icon className="size-4.5" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className={cn("block truncate text-sm font-medium", selected && "text-emerald-700 dark:text-emerald-400")}>{option.label}</span>
              {option.hint && <span className="block truncate text-xs text-muted-foreground">{option.hint}</span>}
              {isLocked && <span className="block truncate text-xs font-medium text-emerald-700 dark:text-emerald-400">Shop area</span>}
            </span>
            {selected && (
              <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Check className="size-3" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
