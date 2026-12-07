"use client";

import { useState, type ChangeEvent, type ReactNode } from "react";
import type { Category } from "@prisma/client";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VENUE_KINDS } from "@/lib/hall-info";
import { cn } from "@/lib/utils";
import { getCategoryFields, type FieldDef } from "@/lib/vendor-fields";
import { ToggleChips } from "./ToggleChips";
import type { FormErrors } from "./types";

type Props = {
  category: Category | "";
  value: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
  errors: FormErrors;
};

/** Yes / No / Unknown: "not asked" must stay different from "no". */
function TriState({ value, onChange }: { value: unknown; onChange: (next: boolean | undefined) => void }) {
  const options: { label: string; v: boolean | undefined }[] = [
    { label: "Yes", v: true },
    { label: "No", v: false },
    { label: "Not asked", v: undefined },
  ];
  return (
    <div className="inline-flex overflow-hidden rounded-lg border" role="radiogroup">
      {options.map((option) => {
        const selected = value === option.v;
        return (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.v)}
            className={cn(
              "border-r px-3.5 py-1.5 text-sm last:border-r-0",
              selected ? "bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** The question to ask the vendor, behind an info icon (a popover, so it also opens by tap). */
function FieldInfo({ field }: { field: FieldDef }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" aria-label={`About: ${field.label}`} className="rounded-full p-0.5 text-muted-foreground hover:text-primary">
          <Info className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[90vw] space-y-2 text-sm leading-6">
        <p>{field.ask}</p>
        {field.key === "venueType" && (
          <ul className="space-y-1 border-t pt-2">
            {VENUE_KINDS.map((kind) => (
              <li key={kind.value}>
                <span className="font-medium">{kind.name}:</span> {kind.text}
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}

function Field({ field, value, onChange, error }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void; error?: string }) {
  const id = `details-${field.key}`;
  return (
    <div className={cn("space-y-1.5", field.type === "multi" && "sm:col-span-2")}>
      <div className="flex items-center gap-1.5">
        <Label htmlFor={id}>
          {field.label}
          {field.required && <span className="text-destructive"> *</span>}
        </Label>
        {field.ask && <FieldInfo field={field} />}
      </div>
      {field.type === "number" && (
        <div className="flex items-center gap-2">
          <Input
            id={id}
            type="number"
            inputMode="numeric"
            min={field.min}
            max={field.max}
            value={typeof value === "number" ? value : ""}
            onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
            className="max-w-48"
          />
          {field.unit && <span className="text-sm text-muted-foreground">{field.unit}</span>}
        </div>
      )}
      {field.type === "text" && <Input id={id} value={typeof value === "string" ? value : ""} onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} />}
      {field.type === "boolean" && <TriState value={value} onChange={onChange} />}
      {field.type === "select" && (
        <ToggleChips single options={field.options} value={typeof value === "string" ? [value] : []} onChange={(next) => onChange(next[0])} />
      )}
      {field.type === "multi" && (
        <ToggleChips options={field.options} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />
      )}
      {field.hint && <p className="text-xs text-muted-foreground">{field.hint}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function CategoryDetails({ category, value, onChange, errors }: Props) {
  const fields = getCategoryFields(category);
  if (fields.length === 0) return null;

  const render = (field: FieldDef) => (
    <Field
      key={field.key}
      field={field}
      value={value[field.key]}
      error={errors[`details.${field.key}`]}
      onChange={(next) => {
        const copy = { ...value };
        if (next === undefined) delete copy[field.key];
        else copy[field.key] = next;
        onChange(copy);
      }}
    />
  );

  // Categories with many fields (grouped in the config) open one part at a time.
  const groups = [...new Set(fields.flatMap((field) => (field.group ? [field.group] : [])))];
  if (groups.length === 0) return <div className="grid gap-5 sm:grid-cols-2">{fields.map(render)}</div>;

  const hasError = (group: string) => fields.some((field) => field.group === group && errors[`details.${field.key}`]);
  return <GroupedDetails groups={groups} fields={fields} value={value} hasError={hasError} render={render} />;
}

function GroupedDetails({
  groups,
  fields,
  value,
  hasError,
  render,
}: {
  groups: string[];
  fields: FieldDef[];
  value: Record<string, unknown>;
  hasError: (group: string) => boolean;
  render: (field: FieldDef) => ReactNode;
}) {
  const [open, setOpen] = useState(groups[0]);
  // A part with an error opens by itself when the errors arrive.
  const failing = groups.find(hasError) ?? "";
  const [seen, setSeen] = useState("");
  if (failing !== seen) {
    setSeen(failing);
    if (failing) setOpen(failing);
  }

  return (
    <Accordion type="single" collapsible value={open} onValueChange={setOpen} className="space-y-3">
      {groups.map((group, index) => {
        const own = fields.filter((field) => field.group === group);
        const filled = own.filter((field) => value[field.key] !== undefined && value[field.key] !== "").length;
        const next = groups[index + 1];
        return (
          <AccordionItem key={group} value={group} className={cn("rounded-lg border px-4 last:border-b sm:px-5", hasError(group) && "border-destructive")}>
            <AccordionTrigger className="items-center text-base font-semibold hover:no-underline">
              <span className="flex flex-1 flex-wrap items-center justify-between gap-2">
                {group}
                <span className={cn("text-sm font-normal", filled === own.length ? "text-emerald-600" : "text-muted-foreground")}>
                  {filled}/{own.length} filled
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="border-t pt-5 pb-5">
              <div className="grid gap-x-10 gap-y-7 md:grid-cols-2 [&_button]:text-base [&_input]:h-11 [&_input]:text-base [&_label]:text-base">{own.map(render)}</div>
              {next && (
                <Button type="button" variant="outline" className="mt-6" onClick={() => setOpen(next)}>
                  Next: {next}
                </Button>
              )}
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
