"use client";

import type { ChangeEvent } from "react";
import type { Category } from "@prisma/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    { label: "Unknown", v: undefined },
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

function Field({ field, value, onChange, error }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void; error?: string }) {
  const id = `details-${field.key}`;
  return (
    <div className={cn("space-y-1.5", field.type === "multi" && "sm:col-span-2")}>
      <Label htmlFor={id}>
        {field.label}
        {field.required && <span className="text-destructive"> *</span>}
      </Label>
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

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((field) => (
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
      ))}
    </div>
  );
}
