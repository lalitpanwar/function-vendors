"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Option<V extends string> = { value: V; label: string; hint?: string };

/** Pick-many (or pick-one) buttons: easier on a phone than a dropdown or checkbox list. */
export function ToggleChips<V extends string>({
  options,
  value,
  onChange,
  single = false,
  className,
}: {
  options: Option<V>[];
  value: V[];
  onChange: (next: V[]) => void;
  single?: boolean;
  className?: string;
}) {
  function toggle(option: V) {
    if (single) return onChange(value.includes(option) ? [] : [option]);
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)} role="group">
      {options.map((option) => {
        const selected = value.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => toggle(option.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              selected
                ? "border-logo bg-logo/10 font-medium text-logo"
                : "border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {selected && <Check className="size-3.5" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
