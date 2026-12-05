"use client";

import { Check, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

type Option<V extends string> = { value: V; label: string; hint?: string };

/** Pick-many (or pick-one) buttons: easier on a phone than a dropdown or checkbox list. */
export function ToggleChips<V extends string>({
  options,
  value,
  onChange,
  single = false,
  locked = [],
  className,
}: {
  options: Option<V>[];
  value: V[];
  onChange: (next: V[]) => void;
  single?: boolean;
  /** Always selected and cannot be switched off. */
  locked?: V[];
  className?: string;
}) {
  function toggle(option: V) {
    if (locked.includes(option)) return;
    if (single) return onChange(value.includes(option) ? [] : [option]);
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)} role="group">
      {options.map((option) => {
        const isLocked = locked.includes(option.value);
        const selected = value.includes(option.value) || isLocked;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            aria-disabled={isLocked || undefined}
            title={isLocked ? "Shop area: always included" : undefined}
            onClick={() => toggle(option.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
              isLocked && "cursor-default",
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              selected
                ? "border-emerald-500 bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                : "border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {isLocked ? <Lock className="size-3" /> : selected && <Check className="size-3.5" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
