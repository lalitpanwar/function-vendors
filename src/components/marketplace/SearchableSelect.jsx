"use client";

import { useEffect, useId, useState } from "react";
import { ChevronsUpDown } from "lucide-react";

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const ALL = "all";

/**
 * SearchableSelect
 *
 * A type-to-filter combobox (Popover + Command) — used instead of a plain
 * <Select> wherever the option list is long enough that scrolling through it
 * is worse than just typing a few letters (profession/city pickers).
 *
 * @param {{id: string, name: string}[]} options
 * @param {string} value - selected option id, or "all"
 * @param {(id: string) => void} onChange
 * @param {string} placeholder - shown on the trigger when nothing is picked
 * @param {string} [anyLabel] - label of the "any" option in the list (defaults to placeholder)
 * @param {React.ComponentType} [icon] - lucide icon shown at the trigger's left edge
 */
/**
 * Cycles through example entries ("e.g. Electrician", "e.g. Plumber") so the
 * empty box shows what to type. Pauses for users who ask for reduced motion.
 */
function RotatingHint({ items }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), 2200);
    return () => clearInterval(id);
  }, [items.length]);

  return (
    <span key={index} className="animate-in fade-in duration-500 motion-reduce:animate-none">
      e.g. {items[index % items.length]}
    </span>
  );
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder,
  anyLabel = placeholder,
  icon: Icon,
  hints = [],
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.id === value);
  const listId = useId();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          className="flex h-11 w-full items-center gap-2 rounded-xl border-0 bg-transparent px-1 text-base transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none sm:px-2"
        >
          {Icon && <Icon className="size-4.5 shrink-0 text-muted-foreground" />}
          <span
            className={cn(
              "flex-1 truncate text-left font-semibold text-brown",
              !selected && "font-medium text-muted-foreground",
            )}
          >
            {selected ? selected.name : hints.length > 0 ? <RotatingHint items={hints} /> : placeholder}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command>
          <CommandInput placeholder={`Search ${placeholder.toLowerCase()}...`} />
          <CommandList id={listId}>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value={anyLabel}
                data-checked={value === ALL}
                onSelect={() => {
                  onChange(ALL);
                  setOpen(false);
                }}
              >
                {anyLabel}
              </CommandItem>
              {options.map((option) => (
                <CommandItem
                  key={option.id}
                  value={option.name}
                  data-checked={value === option.id}
                  onSelect={() => {
                    onChange(option.id);
                    setOpen(false);
                  }}
                >
                  {option.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
