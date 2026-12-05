"use client";

import { useMemo, useState, useTransition } from "react";
import type { Category, PriceKind } from "@prisma/client";
import { Check, ChevronDown, MessageSquarePlus, Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

import { proposeCatalogItemAction } from "@/actions/vendor/vendor.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { COMMON_UNITS, PRICE_KIND_META } from "@/lib/taxonomy";
import type { CatalogOption, FormErrors, PriceRowState } from "./types";

type Props = {
  kind: PriceKind;
  category: Category | "";
  catalog: CatalogOption[];
  rows: PriceRowState[];
  /** Rows of both kinds, to hide items already chosen and keep indexes for errors. */
  allRows: PriceRowState[];
  errors: FormErrors;
  onRowsChange: (next: PriceRowState[]) => void;
  onCatalogAdd: (item: CatalogOption) => void;
};

const COLS = "md:grid-cols-[minmax(0,1fr)_6.5rem_6.5rem_11rem_4.75rem]";

/** Free-text unit with a dropdown of common ones; the arrow is its own button so it never hides behind the text. */
function UnitField({ value, onChange, invalid }: { value: string; onChange: (next: string) => void; invalid: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex">
      <Input aria-label="Unit" placeholder="per function" value={value} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} aria-invalid={invalid} className="h-9 min-w-0 rounded-r-none" />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" size="icon" className="size-9 shrink-0 rounded-l-none border-l-0" aria-label="Pick a unit">
            <ChevronDown className="size-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-48 p-1">
          {COMMON_UNITS.map((unit) => (
            <button
              key={unit}
              type="button"
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
              onClick={() => {
                onChange(unit);
                setOpen(false);
              }}
            >
              {unit}
              {value === unit && <Check className="size-3.5" />}
            </button>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  );
}

function RateRow({
  row,
  item,
  error,
  onChange,
  onRemove,
}: {
  row: PriceRowState;
  item: CatalogOption | undefined;
  error: (field: string) => string | undefined;
  onChange: (patch: Partial<PriceRowState>) => void;
  onRemove: () => void;
}) {
  const [noteOpen, setNoteOpen] = useState(Boolean(row.note));
  const invalid = (field: string) => Boolean(error(field));
  return (
    <div className="space-y-2 px-3 py-2.5">
      <div className={cn("grid grid-cols-2 items-center gap-2", COLS)}>
        <div className="col-span-2 flex min-w-0 items-center gap-2 md:col-span-1">
          <span className="truncate text-sm font-medium">{item?.name ?? "Item"}</span>
          {item && !item.isApproved && <Badge variant="outline" className="shrink-0 text-[10px]">pending approval</Badge>}
        </div>
        <Input aria-label="Min rate" type="number" inputMode="numeric" min={0} placeholder="Min ₹" value={row.min} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ min: e.target.value })} aria-invalid={invalid("min")} className="h-9" />
        <Input aria-label="Max rate" type="number" inputMode="numeric" min={0} placeholder="Max ₹" value={row.max} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ max: e.target.value })} aria-invalid={invalid("max")} className="h-9" />
        <UnitField value={row.unit} onChange={(unit) => onChange({ unit })} invalid={invalid("unit")} />
        <div className="flex justify-end gap-0.5">
          <Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Add a note" title="Add a note" onClick={() => setNoteOpen((v) => !v)}>
            <MessageSquarePlus className={cn("size-4", row.note && "text-primary")} />
          </Button>
          <Button type="button" variant="ghost" size="icon" className="size-8" aria-label={`Remove ${item?.name ?? "item"}`} onClick={onRemove}>
            <X className="size-4" />
          </Button>
        </div>
      </div>
      {noteOpen && <Input aria-label="Note" value={row.note} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ note: e.target.value })} placeholder="Note, e.g. HD + hairstyle included" className="h-9" />}
      {(error("catalogItemId") || error("min") || error("max") || error("unit")) && (
        <p className="text-xs text-destructive">{error("catalogItemId") || error("min") || error("max") || error("unit")}</p>
      )}
    </div>
  );
}

export function PriceSection({ kind, category, catalog, rows, allRows, errors, onRowsChange, onCatalogAdd }: Props) {
  const meta = PRICE_KIND_META[kind];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [proposing, startProposal] = useTransition();

  const options = useMemo(() => catalog.filter((item) => item.category === category && item.kind === kind), [catalog, category, kind]);
  const chosen = new Set(allRows.map((row) => row.catalogItemId));
  const byId = new Map(catalog.map((item) => [item.id, item]));
  const available = options.filter((item) => !chosen.has(item.id));
  const typed = query.trim();
  const exact = options.some((item) => item.name.toLowerCase() === typed.toLowerCase());

  const newRow = (item: CatalogOption): PriceRowState => ({ key: crypto.randomUUID(), catalogItemId: item.id, min: "", max: "", unit: item.defaultUnit ?? "", note: "" });

  function addPicked() {
    const items = available.filter((item) => picked.includes(item.id));
    if (items.length) onRowsChange([...rows, ...items.map(newRow)]);
    setPicked([]);
    setOpen(false);
    setQuery("");
  }

  function propose() {
    if (!category) return;
    startProposal(async () => {
      const result = await proposeCatalogItemAction({ category, kind, name: typed });
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      const item = (result as { data: CatalogOption }).data;
      const option: CatalogOption = { id: item.id, category, kind, name: item.name, defaultUnit: item.defaultUnit, isApproved: item.isApproved };
      onCatalogAdd(option);
      if (!chosen.has(option.id)) onRowsChange([...rows, newRow(option)]);
      setQuery("");
      toast.success(result.message);
    });
  }

  const update = (key: string, patch: Partial<PriceRowState>) => onRowsChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{meta.hint}</p>

        <Popover open={open} onOpenChange={(next: boolean) => { setOpen(next); if (!next) setPicked([]); }}>
          <PopoverTrigger asChild>
            <Button type="button" size="sm" disabled={!category}>
              <Plus className="size-4" />
              Add {meta.label.toLowerCase()}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[min(24rem,calc(100vw-2rem))] p-0">
            <Command>
              <CommandInput placeholder={`Search or type a new ${meta.single.toLowerCase()}...`} value={query} onValueChange={setQuery} />
              <CommandList className="max-h-72">
                <CommandEmpty>{typed ? "Not in the list." : "Everything is already added."}</CommandEmpty>
                <CommandGroup heading={available.length ? "Tick all that apply" : undefined}>
                  {available.map((item) => {
                    const on = picked.includes(item.id);
                    return (
                      <CommandItem key={item.id} value={item.name} onSelect={() => setPicked((p) => (on ? p.filter((id) => id !== item.id) : [...p, item.id]))}>
                        <span className={cn("flex size-4 items-center justify-center rounded border", on ? "border-primary bg-primary text-primary-foreground" : "border-input")}>{on && <Check className="size-3" />}</span>
                        <span className="flex-1">{item.name}</span>
                        {!item.isApproved && <Badge variant="outline">pending</Badge>}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
              {typed.length >= 2 && !exact && (
                <div className="border-t p-2">
                  <Button type="button" variant="ghost" size="sm" className="w-full justify-start" disabled={proposing} onClick={propose}>
                    <Sparkles className="size-4" />
                    {proposing ? "Adding..." : `Add "${typed}" as a new item`}
                  </Button>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 border-t p-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setPicked(available.map((i) => i.id))} disabled={!available.length}>
                  Select all
                </Button>
                <Button type="button" size="sm" onClick={addPicked} disabled={!picked.length}>
                  Add {picked.length || ""} selected
                </Button>
              </div>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {!category && <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Choose a category first.</p>}
      {category && rows.length === 0 && (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          No {meta.label.toLowerCase()} added yet. Use &quot;Add {meta.label.toLowerCase()}&quot; to pick several at once.
        </p>
      )}

      {rows.length > 0 && (
        <div className="overflow-hidden rounded-lg border">
          <div className={cn("hidden gap-2 border-b bg-muted/50 px-3 py-2 text-xs font-medium text-muted-foreground md:grid", COLS)}>
            <span>{meta.single}</span>
            <span>Min ₹</span>
            <span>Max ₹</span>
            <span>Unit</span>
            <span />
          </div>
          {/* The list scrolls inside itself, so many rows never make the page endless. */}
          <div className="max-h-[26rem] divide-y overflow-y-auto">
            {rows.map((row) => {
              const index = allRows.findIndex((r) => r.key === row.key);
              return (
                <RateRow
                  key={row.key}
                  row={row}
                  item={byId.get(row.catalogItemId)}
                  error={(field) => errors[`prices.${index}.${field}`]}
                  onChange={(patch) => update(row.key, patch)}
                  onRemove={() => onRowsChange(rows.filter((r) => r.key !== row.key))}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
