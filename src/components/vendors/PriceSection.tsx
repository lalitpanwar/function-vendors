"use client";

import { useMemo, useState, useTransition } from "react";
import type { Category, PriceKind } from "@prisma/client";
import { ChevronsUpDown, Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

import { proposeCatalogItemAction } from "@/actions/vendor/vendor.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PRICE_KIND_META } from "@/lib/taxonomy";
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

export function PriceSection({ kind, category, catalog, rows, allRows, errors, onRowsChange, onCatalogAdd }: Props) {
  const meta = PRICE_KIND_META[kind];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [proposing, startProposal] = useTransition();

  const options = useMemo(() => catalog.filter((item) => item.category === category && item.kind === kind), [catalog, category, kind]);
  const chosen = new Set(allRows.map((row) => row.catalogItemId));
  const byId = new Map(catalog.map((item) => [item.id, item]));
  const available = options.filter((item) => !chosen.has(item.id));
  const typed = query.trim();
  const exact = options.some((item) => item.name.toLowerCase() === typed.toLowerCase());

  function add(item: CatalogOption) {
    onRowsChange([
      ...rows,
      { key: crypto.randomUUID(), catalogItemId: item.id, min: "", max: "", unit: item.defaultUnit ?? "", note: "" },
    ]);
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
      if (!chosen.has(option.id)) add(option);
      toast.success(result.message);
    });
  }

  function update(key: string, patch: Partial<PriceRowState>) {
    onRowsChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">
            {meta.label} <span className="font-normal text-muted-foreground">({rows.length})</span>
          </h3>
          <p className="text-xs text-muted-foreground">{meta.hint}</p>
        </div>

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" size="sm" disabled={!category}>
              <Plus className="size-4" />
              Add {meta.single.toLowerCase()}
              <ChevronsUpDown className="size-3.5 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
            <Command>
              <CommandInput placeholder={`Search or type a ${meta.single.toLowerCase()}...`} value={query} onValueChange={setQuery} />
              <CommandList>
                <CommandEmpty>{typed ? "Not in the list." : "No items left."}</CommandEmpty>
                <CommandGroup>
                  {available.map((item) => (
                    <CommandItem key={item.id} value={item.name} onSelect={() => add(item)}>
                      <span className="flex-1">{item.name}</span>
                      {!item.isApproved && <Badge variant="outline">pending</Badge>}
                    </CommandItem>
                  ))}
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
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {!category && <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">Choose a category first.</p>}
      {category && rows.length === 0 && (
        <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          No {meta.single.toLowerCase()} added yet. Use &quot;Add {meta.single.toLowerCase()}&quot; above.
        </p>
      )}

      {rows.map((row) => {
        const item = byId.get(row.catalogItemId);
        const index = allRows.findIndex((r) => r.key === row.key);
        const err = (field: string) => errors[`prices.${index}.${field}`];
        return (
          <div key={row.key} className="space-y-3 rounded-lg border bg-muted/30 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium wrap-break-word">{item?.name ?? "Item"}</p>
                {item && !item.isApproved && <p className="text-xs text-amber-600">Admin approve karega to sabko dikhega</p>}
                {err("catalogItemId") && <p className="text-sm text-destructive">{err("catalogItemId")}</p>}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0"
                aria-label={`Remove ${item?.name ?? "item"}`}
                onClick={() => onRowsChange(rows.filter((r) => r.key !== row.key))}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <label className="space-y-1 text-xs text-muted-foreground">
                Min rate (₹)
                <Input type="number" inputMode="numeric" min={0} value={row.min} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update(row.key, { min: e.target.value })} aria-invalid={Boolean(err("min"))} />
                {err("min") && <span className="block text-sm text-destructive">{err("min")}</span>}
              </label>
              <label className="space-y-1 text-xs text-muted-foreground">
                Max rate (₹, optional)
                <Input type="number" inputMode="numeric" min={0} value={row.max} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update(row.key, { max: e.target.value })} aria-invalid={Boolean(err("max"))} />
                {err("max") && <span className="block text-sm text-destructive">{err("max")}</span>}
              </label>
              <label className="col-span-2 space-y-1 text-xs text-muted-foreground">
                Unit
                <Input list="price-units" value={row.unit} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update(row.key, { unit: e.target.value })} placeholder="per function" aria-invalid={Boolean(err("unit"))} />
                {err("unit") && <span className="block text-sm text-destructive">{err("unit")}</span>}
              </label>
            </div>

            <label className="block space-y-1 text-xs text-muted-foreground">
              Note (optional)
              <Input value={row.note} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update(row.key, { note: e.target.value })} placeholder="e.g. HD + hairstyle included" />
            </label>
          </div>
        );
      })}
    </div>
  );
}
