/**
 * The Excel format for bulk vendor entry: one sheet per category plus a "Rates" sheet.
 * The template and the reader are both built from the same category config, so they cannot drift apart.
 * Server only (exceljs).
 */
import ExcelJS from "exceljs";
import type { Category } from "@prisma/client";

import { AREA_META, AREAS, CATEGORIES, CATEGORY_META, COMMON_UNITS, FUNCTION_META, FUNCTIONS } from "@/lib/taxonomy";
import { getCategoryFields, type FieldDef } from "@/lib/vendor-fields";

export const MAX_IMPORT_ROWS = 300;
const TEMPLATE_ROWS = 300;
const RATES_SHEET = "Rates";
const ITEMS_SHEET = "Items";
const GUIDE_SHEET = "Guide";

const CATEGORY_LIST = CATEGORIES.filter((c) => c !== "OTHER");

/** Excel sheet names can't contain / \ ? * [ ] : and are at most 31 characters. */
const sheetName = (category: Category) => CATEGORY_META[category].label.replace(/\s*[\\/?*[\]:]\s*/g, " - ").slice(0, 31);

const BASE = [
  { key: "name", header: "Name*", width: 28, note: "Shop or vendor name." },
  { key: "phone", header: "Phone*", width: 16, note: "10 digit mobile number." },
  { key: "whatsapp", header: "WhatsApp", width: 16, note: "Only if different from Phone." },
  { key: "area", header: "Area*", width: 16, note: "Pick from the list." },
  { key: "address", header: "Address", width: 34, note: "Full address." },
  { key: "serviceArea", header: "Service areas", width: 28, note: `Comma separated: ${AREAS.map((a) => AREA_META[a].label).join(", ")}` },
  { key: "functions", header: "Functions", width: 28, note: `Comma separated: ${FUNCTIONS.map((f) => FUNCTION_META[f].label).join(", ")}` },
  { key: "description", header: "About", width: 50, note: "Description shown on the vendor page." },
  { key: "verified", header: "Verified", width: 10, note: "Yes only after the team has checked name, phone number and location." },
  { key: "source", header: "Source", width: 22, note: "Who gave this information." },
] as const;

const RATE_HEADERS = ["Phone*", "Category*", "Item*", "Rate*", "Max rate", "Unit"] as const;

const fieldNote = (field: FieldDef) => {
  if (field.type === "multi") return `Comma separated: ${field.options.map((o) => o.label).join(", ")}`;
  if (field.type === "select") return `One of: ${field.options.map((o) => o.label).join(", ")}`;
  if (field.type === "boolean") return "Yes or No. Leave empty if not asked.";
  if (field.type === "number") return field.hint ?? "Numbers only.";
  return field.hint ?? "Short text.";
};

export type CatalogEntry = { id: string; category: Category; name: string; kind: string; defaultUnit: string | null };

const listValidation = (formula: string): ExcelJS.DataValidation => ({ type: "list", allowBlank: true, formulae: [formula], showErrorMessage: true });

function styleHeader(sheet: ExcelJS.Worksheet) {
  const row = sheet.getRow(1);
  row.font = { bold: true };
  row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFEFF4" } };
  sheet.views = [{ state: "frozen", ySplit: 1 }];
}

const columnsFor = (category: Category) => [
  ...BASE.map((c) => ({ ...c })),
  ...getCategoryFields(category).map((f) => ({ key: f.key, header: f.label, width: Math.max(18, f.label.length + 4), note: [f.ask, fieldNote(f)].filter(Boolean).join(" ") })),
];

/** Asked besides the form fields: money and booking terms. [question, where to write the answer] */
const VENUE_EXTRA_QUESTIONS: [string, string][] = [
  ["आपका, मालिक या मैनेजर का फोन नंबर क्या है? पूरा पता क्या है?", "Phone, Address"],
  ["एक दिन की बुकिंग का रेट क्या है? सीज़न (सहालग) में अलग है?", "Rates sheet, About"],
  ["रेट में क्या-क्या शामिल है? (बिजली, सफ़ाई, कुर्सी, सजावट, जनरेटर का डीज़ल)", "About"],
  ["खाने की प्लेट का रेट क्या है? (शाकाहारी / नॉन-वेज)", "Rates sheet"],
  ["बुकिंग के लिए एडवांस कितना लगता है?", "About"],
  ["बुकिंग रद्द करने पर एडवांस वापस होता है?", "About"],
  ["जगह कितने बजे से कितने बजे तक मिलती है?", "About"],
  ["क्या आप अपनी जगह की फोटो देंगे और उसे fved पर दिखाने की इजाज़त है?", "Photos (dashboard)"],
];

/** The list to keep in hand while talking to a wedding venue. Built from the form fields, so it stays in step. */
function addVenueQuestions(book: ExcelJS.Workbook) {
  const sheet = book.addWorksheet("Venue questions");
  sheet.columns = [{ width: 8 }, { width: 80 }, { width: 34 }, { width: 40 }];
  sheet.addRow(["No.", "वेंडर से पूछें", "Write in", "जवाब"]);
  styleHeader(sheet);
  const fromFields = getCategoryFields("MARRIAGE_HALL").map((field): [string, string] => [field.ask ?? field.label, field.label]);
  [...fromFields, ...VENUE_EXTRA_QUESTIONS].forEach(([question, where], i) => sheet.addRow([i + 1, question, where]));
  sheet.getColumn(2).alignment = { wrapText: true, vertical: "top" };
  sheet.getColumn(3).alignment = { wrapText: true, vertical: "top" };
}

/** A readable list of every column in every category, for whoever collects the data. */
export async function buildGuide() {
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet(GUIDE_SHEET);
  sheet.columns = [{ width: 28 }, { width: 34 }, { width: 12 }, { width: 90 }];
  sheet.addRow(["Category", "Column", "Required", "How to fill"]);
  styleHeader(sheet);

  const add = (category: string, header: string, note: string) =>
    sheet.addRow([category, header.replace(/\*$/, ""), header.endsWith("*") ? "Yes" : "No", note]);

  BASE.forEach((column) => add("All categories", column.header, column.note));
  for (const category of CATEGORY_LIST) {
    columnsFor(category)
      .slice(BASE.length)
      .forEach((column) => add(CATEGORY_META[category].label, column.header, column.note));
  }
  const rateNotes = ["Phone of the vendor's row.", "Category of the vendor's row.", "Copy the name from the Items sheet.", "Digits only.", "Only for a range.", "e.g. per plate, per function."];
  RATE_HEADERS.forEach((header, i) => add("Rates sheet", header, rateNotes[i]));
  sheet.getColumn(4).alignment = { wrapText: true, vertical: "top" };
  addVenueQuestions(book);

  return book.xlsx.writeBuffer();
}

/** The blank file: every category, or only one, for a person collecting that kind. */
export async function buildTemplate(catalog: CatalogEntry[], only?: Category) {
  const book = new ExcelJS.Workbook();
  const categories = only ? [only] : CATEGORY_LIST;
  const entries = only ? catalog.filter((item) => item.category === only) : catalog;

  const guide = book.addWorksheet(GUIDE_SHEET);
  guide.columns = [{ width: 110 }];
  guide.addRows(
    [
      "How to fill this file",
      "1. Open the sheet of the vendor's category. One vendor = one row. Columns marked * are required.",
      "2. Rates go in the 'Rates' sheet: one service or product per row. Phone and Category must match the vendor's row.",
      "3. Item names must be copied from the 'Items' sheet. Rate is digits only (no ₹, no commas).",
      "4. Move the mouse over a column heading to see how to fill it. Do not rename sheets or headings.",
      "5. Photos are not imported. Add them from the dashboard after the import.",
      "",
      "Example vendor (Tent House sheet): Sharma Tent House | 9876543210 | | Nandgram | Gali 4 | Nandgram, Sihani | Shaadi, Sagai",
      "Example rate (Rates sheet): 9876543210 | Tent House | (an item from the Items sheet) | 5000 | 8000 | per function",
    ].map((text) => [text]),
  );
  guide.getRow(1).font = { bold: true, size: 14 };
  guide.getColumn(1).alignment = { wrapText: true, vertical: "top" };

  if (categories.includes("MARRIAGE_HALL")) addVenueQuestions(book);

  const areaList = `"${AREAS.map((a) => AREA_META[a].label).join(",")}"`;

  for (const category of categories) {
    const sheet = book.addWorksheet(sheetName(category));
    const fields = getCategoryFields(category);
    const columns = columnsFor(category);
    sheet.columns = columns.map(({ key, header, width }) => ({ key, header, width }));
    styleHeader(sheet);
    columns.forEach((column, index) => {
      sheet.getCell(1, index + 1).note = column.note;
      // Text format keeps long numbers such as phones exactly as typed.
      if (column.key === "phone" || column.key === "whatsapp") sheet.getColumn(index + 1).numFmt = "@";
    });
    for (let row = 2; row <= TEMPLATE_ROWS + 1; row++) {
      sheet.getCell(row, columns.findIndex((c) => c.key === "area") + 1).dataValidation = listValidation(areaList);
      sheet.getCell(row, columns.findIndex((c) => c.key === "verified") + 1).dataValidation = listValidation('"Yes,No"');
      for (const field of fields) {
        const col = columns.findIndex((c) => c.key === field.key) + 1;
        if (field.type === "boolean") sheet.getCell(row, col).dataValidation = listValidation('"Yes,No"');
      }
    }
  }

  const rates = book.addWorksheet(RATES_SHEET);
  rates.columns = [16, 22, 34, 12, 12, 20].map((width, i) => ({ header: RATE_HEADERS[i], width }));
  styleHeader(rates);
  rates.getColumn(1).numFmt = "@";

  const items = book.addWorksheet(ITEMS_SHEET);
  items.columns = [
    { header: "Category", width: 22 },
    { header: "Item", width: 34 },
    { header: "Type", width: 12 },
    { header: "Usual unit", width: 18 },
    { header: "", width: 4 },
    { header: "Category list", width: 22 },
    { header: "Unit list", width: 20 },
  ];
  styleHeader(items);
  entries.forEach((item) => items.addRow([CATEGORY_META[item.category].label, item.name, item.kind === "PRODUCT" ? "Product" : "Service", item.defaultUnit ?? ""]));
  categories.forEach((category, i) => (items.getCell(i + 2, 6).value = CATEGORY_META[category].label));
  COMMON_UNITS.forEach((unit, i) => (items.getCell(i + 2, 7).value = unit));

  for (let row = 2; row <= TEMPLATE_ROWS * 3 + 1; row++) {
    rates.getCell(row, 2).dataValidation = listValidation(`${ITEMS_SHEET}!$F$2:$F$${categories.length + 1}`);
    // Units are a suggestion: other text is allowed.
    rates.getCell(row, 6).dataValidation = { ...listValidation(`${ITEMS_SHEET}!$G$2:$G$${COMMON_UNITS.length + 1}`), showErrorMessage: false };
  }

  return book.xlsx.writeBuffer();
}

export type ParsedVendor = {
  /** "Halwai - Catering, row 4" */
  where: string;
  name: string;
  errors: string[];
  input: {
    name: string;
    category: Category;
    phone: string;
    whatsapp?: string;
    area: string;
    address?: string;
    serviceArea: string[];
    functions: string[];
    description?: string;
    source?: string;
    verified: boolean;
    details: Record<string, unknown>;
    prices: { catalogItemId: string; min: number; max: number | null; unit: string }[];
  };
};

const norm = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");

/** Accepts the English label, the Hindi label or the stored code. */
function matchCode<T extends string>(codes: readonly T[], meta: Record<T, { label: string; hi: string }>, text: string): T | undefined {
  const t = norm(text);
  return codes.find((c) => norm(meta[c].label) === t || meta[c].hi === text.trim() || norm(c) === t);
}

const splitList = (text: string) => text.split(/[,\n]/).map((part) => part.trim()).filter(Boolean);

function yesNo(text: string): boolean | undefined | null {
  const t = norm(text);
  if (!t) return undefined;
  if (["yes", "y", "haan", "हाँ", "true", "1"].includes(t)) return true;
  if (["no", "n", "nahi", "नहीं", "false", "0"].includes(t)) return false;
  return null;
}

const wholeNumber = (text: string) => {
  const cleaned = text.replace(/[₹,\s]/g, "");
  return /^\d+$/.test(cleaned) ? Number(cleaned) : null;
};

function parseField(field: FieldDef, text: string, errors: string[]): unknown {
  if (!text) return undefined;
  const bad = (hint: string) => {
    errors.push(`${field.label}: "${text}" is not valid. ${hint}`);
    return undefined;
  };
  if (field.type === "boolean") return yesNo(text) ?? bad("Write Yes or No.");
  if (field.type === "number") {
    const value = wholeNumber(text);
    if (value === null) return bad("Digits only.");
    if (value < (field.min ?? 0) || value > (field.max ?? 1_000_000)) return bad(`Must be ${field.min ?? 0} to ${field.max ?? 1_000_000}.`);
    return value;
  }
  if (field.type === "text") return text.slice(0, 200);
  const pick = (part: string) => field.options.find((o) => norm(o.label) === norm(part) || o.hi === part || o.value === norm(part))?.value;
  const parts = field.type === "multi" ? splitList(text) : [text];
  const values = parts.map(pick);
  if (values.some((v) => !v)) return bad(`Choose from: ${field.options.map((o) => o.label).join(", ")}`);
  return field.type === "multi" ? [...new Set(values)] : values[0];
}

/** Column position by heading, so columns may be reordered. */
function headings(sheet: ExcelJS.Worksheet) {
  const map = new Map<string, number>();
  sheet.getRow(1).eachCell((cell, col) => map.set(norm(cell.text).replace(/\*$/, ""), col));
  return (row: ExcelJS.Row, heading: string) => {
    const col = map.get(norm(heading).replace(/\*$/, ""));
    return col ? String(row.getCell(col).text ?? "").trim() : "";
  };
}

export async function readImportFile(data: ArrayBuffer, catalog: CatalogEntry[]) {
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(data);

  const vendors: ParsedVendor[] = [];
  const fileErrors: string[] = [];
  const byKey = new Map<string, ParsedVendor>();

  for (const category of CATEGORY_LIST) {
    const sheet = book.getWorksheet(sheetName(category));
    if (!sheet) continue;
    const cell = headings(sheet);
    sheet.eachRow((row, number) => {
      if (number === 1) return;
      const base = Object.fromEntries(BASE.map((c) => [c.key, cell(row, c.header)])) as Record<(typeof BASE)[number]["key"], string>;
      const fields = getCategoryFields(category).map((field) => ({ field, text: cell(row, field.label) }));
      if (!Object.values(base).some(Boolean) && !fields.some((f) => f.text)) return;

      const errors: string[] = [];
      const area = matchCode(AREAS, AREA_META, base.area);
      if (!area) errors.push(base.area ? `Area: "${base.area}" is not in the list.` : "Area is empty.");

      const codes = <T extends string>(text: string, all: readonly T[], meta: Record<T, { label: string; hi: string }>, label: string) =>
        [...new Set(splitList(text).flatMap((part) => {
          const code = matchCode(all, meta, part);
          if (!code) errors.push(`${label}: "${part}" is not in the list.`);
          return code ? [code] : [];
        }))];

      const verified = yesNo(base.verified);
      if (verified === null) errors.push("Verified: write Yes or No.");

      const details: Record<string, unknown> = {};
      for (const { field, text } of fields) {
        const value = parseField(field, text, errors);
        if (value !== undefined) details[field.key] = value;
      }

      const vendor: ParsedVendor = {
        where: `${sheet.name}, row ${number}`,
        name: base.name,
        errors,
        input: {
          name: base.name,
          category,
          phone: base.phone,
          whatsapp: base.whatsapp || undefined,
          area: area ?? "",
          address: base.address || undefined,
          serviceArea: codes(base.serviceArea, AREAS, AREA_META, "Service areas"),
          functions: codes(base.functions, FUNCTIONS, FUNCTION_META, "Functions"),
          description: base.description || undefined,
          source: base.source || undefined,
          verified: verified === true,
          details,
          prices: [],
        },
      };
      vendors.push(vendor);
    });
  }

  for (const vendor of vendors) {
    const key = `${vendor.input.phone.replace(/\D/g, "").slice(-10)}|${vendor.input.category}`;
    if (byKey.has(key)) vendor.errors.push(`Same phone and category as ${byKey.get(key)!.where}.`);
    else byKey.set(key, vendor);
  }

  const rates = book.getWorksheet(RATES_SHEET);
  if (rates) {
    const cell = headings(rates);
    rates.eachRow((row, number) => {
      if (number === 1) return;
      const [phone, categoryText, itemText, minText, maxText, unitText] = RATE_HEADERS.map((h) => cell(row, h));
      if (![phone, categoryText, itemText, minText].some(Boolean)) return;
      const where = `Rates, row ${number}`;
      const category = matchCode(CATEGORIES, CATEGORY_META, categoryText);
      const vendor = category && byKey.get(`${phone.replace(/\D/g, "").slice(-10)}|${category}`);
      if (!vendor) {
        fileErrors.push(`${where}: no vendor with phone "${phone}" in category "${categoryText}".`);
        return;
      }
      const item = catalog.find((c) => c.category === category && norm(c.name) === norm(itemText));
      const min = wholeNumber(minText);
      const max = maxText ? wholeNumber(maxText) : null;
      if (!item) vendor.errors.push(`${where}: item "${itemText}" is not in the Items sheet for this category.`);
      else if (min === null || (maxText && (max === null || max < min))) vendor.errors.push(`${where}: check the rate.`);
      else if (vendor.input.prices.some((p) => p.catalogItemId === item.id)) vendor.errors.push(`${where}: "${itemText}" is written twice.`);
      else vendor.input.prices.push({ catalogItemId: item.id, min, max, unit: unitText || item.defaultUnit || "per function" });
    });
  }

  return { vendors, fileErrors };
}
