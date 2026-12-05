/**
 * Category-specific fields stored in Vendor.details (JSON).
 *
 * The admin form, the Zod validation and the public vendor page all read this
 * one config. Adding fields to a category, or a whole category, only needs an
 * entry here (a new category also needs the enum value + taxonomy entry).
 *
 * Booleans are optional on purpose: "not asked" is different from "no".
 */
import { z } from "zod";
import type { Category } from "@prisma/client";

type Option = { value: string; label: string };

type Base = { key: string; label: string; required?: boolean; hint?: string };

export type FieldDef =
  | (Base & { type: "text" })
  | (Base & { type: "number"; min?: number; max?: number; unit?: string })
  | (Base & { type: "boolean" })
  | (Base & { type: "select" | "multi"; options: Option[] });

const opts = (...labels: string[]): Option[] =>
  labels.map((label) => ({ value: label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), label }));

export const categoryFields: Partial<Record<Category, FieldDef[]>> = {
  MARRIAGE_HALL: [
    { key: "capacity", label: "Guest capacity", type: "number", min: 1, max: 20000, unit: "people" },
    { key: "venueType", label: "Venue", type: "multi", options: opts("Hall", "Lawn", "Farm house") },
    { key: "hasAC", label: "Air-conditioned", type: "boolean" },
    { key: "outsideCatering", label: "Outside caterer allowed", type: "boolean" },
    { key: "outsideDecor", label: "Outside decorator allowed", type: "boolean" },
    { key: "parking", label: "Parking", type: "boolean" },
    { key: "rooms", label: "Rooms", type: "number", min: 0, max: 500 },
  ],
  TENT_HOUSE: [
    { key: "maxGuests", label: "Largest tent (guests)", type: "number", min: 1, max: 20000, unit: "people" },
    { key: "items", label: "Items", type: "multi", options: opts("Chairs", "Shamiyana", "Cooler", "Gadde", "Stage", "Bartan") },
  ],
  HALWAI: [
    { key: "foodType", label: "Food type", type: "multi", options: opts("Veg", "Non-veg", "No onion-garlic") },
    { key: "minPlates", label: "Minimum plates", type: "number", min: 1, max: 100000, unit: "plate" },
  ],
  WATER_SUPPLIER: [
    { key: "types", label: "Supplies", type: "multi", options: opts("Camper 20L", "Tanker", "Bottle") },
    { key: "minOrder", label: "Minimum order", type: "number", min: 1, max: 100000 },
  ],
  BALLOON_DECORATOR: [
    { key: "themes", label: "Theme", type: "multi", options: opts("Birthday", "Baby shower", "Anniversary", "Welcome baby") },
  ],
  PHOOL_WALA: [
    { key: "work", label: "Work", type: "multi", options: opts("Mandap", "Jaimala", "Gaadi sajana", "Stage", "Puja") },
  ],
};

export function getCategoryFields(category: Category | "" | undefined): FieldDef[] {
  return (category && categoryFields[category]) || [];
}

const emptyToUndefined = (value: unknown) =>
  value === "" || value === null || (Array.isArray(value) && value.length === 0) ? undefined : value;

function fieldSchema(field: FieldDef): z.ZodType {
  switch (field.type) {
    case "text":
      return z.string().trim().max(200);
    case "number":
      return z
        .number()
        .int()
        .min(field.min ?? 0)
        .max(field.max ?? 1_000_000);
    case "boolean":
      return z.boolean();
    case "select": {
      const values = field.options.map((o) => o.value) as [string, ...string[]];
      return z.enum(values);
    }
    case "multi": {
      const values = field.options.map((o) => o.value) as [string, ...string[]];
      return z.array(z.enum(values));
    }
  }
}

/**
 * Zod schema for Vendor.details of one category. Unknown keys are stripped,
 * empty values ("" / []) become undefined, and required fields must be filled.
 * A category without a config gets a schema that strips everything.
 */
export function buildDetailsSchema(category: Category) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of getCategoryFields(category)) {
    const inner = fieldSchema(field);
    shape[field.key] = z.preprocess(emptyToUndefined, field.required ? inner : inner.optional());
  }
  return z.object(shape);
}
