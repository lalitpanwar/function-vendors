import { rupees } from "@/lib/public-urls";
import { AREA_META, CATEGORY_META, FUNCTION_META, VENDOR_STATUS_META } from "@/lib/taxonomy";
import { getCategoryFields } from "@/lib/vendor-fields";
import type { ActivityChange } from "@/repositories/vendor/activity.repository";

/** The part of a vendor that gets compared. Works for the saved row and for what the form sent. */
export type Snapshot = {
  name: string;
  category: keyof typeof CATEGORY_META;
  phone: string;
  whatsapp: string | null;
  area: keyof typeof AREA_META;
  address: string | null;
  serviceArea: string[];
  functions: (keyof typeof FUNCTION_META)[];
  description: string | null;
  source: string | null;
  details: Record<string, unknown>;
  status: keyof typeof VENDOR_STATUS_META;
  rejectionReason: string | null;
  verified: boolean;
  plan: string;
  photos: string[];
  profilePhoto: string | null;
  prices: { catalogItemId: string; name: string; min: number; max: number | null; unit: string; note: string | null }[];
};

const dash = "-";
const text = (value: unknown) => (value === null || value === undefined || value === "" ? dash : String(value));
const list = (values: string[]) => (values.length ? values.join(", ") : dash);
const areaLabel = (value: string) => AREA_META[value as keyof typeof AREA_META]?.label ?? value;

function detailText(value: unknown) {
  if (value === null || value === undefined || value === "") return dash;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : dash;
  return String(value);
}

const rate = (p: Snapshot["prices"][number]) => `${rupees(p.min)}${p.max && p.max > p.min ? ` - ${rupees(p.max)}` : ""} ${p.unit}`;
const sameList = (a: string[], b: string[]) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);

/** Human-readable list of what changed between two versions of a vendor. */
export function diffVendor(before: Snapshot, after: Snapshot): ActivityChange[] {
  const out: ActivityChange[] = [];
  const push = (field: string, from: string, to: string) => {
    if (from !== to) out.push({ field, from, to });
  };

  push("Name", before.name, after.name);
  push("Category", CATEGORY_META[before.category].label, CATEGORY_META[after.category].label);
  push("Phone", before.phone, after.phone);
  push("WhatsApp", text(before.whatsapp), text(after.whatsapp));
  push("Shop area", areaLabel(before.area), areaLabel(after.area));
  push("Address", text(before.address), text(after.address));
  if (!sameList(before.serviceArea, after.serviceArea)) push("Areas they serve", list(before.serviceArea.map(areaLabel)), list(after.serviceArea.map(areaLabel)));
  if (!sameList(before.functions, after.functions)) push("Functions", list(before.functions.map((f) => FUNCTION_META[f].label)), list(after.functions.map((f) => FUNCTION_META[f].label)));
  push("About", text(before.description), text(after.description));
  push("Data source", text(before.source), text(after.source));

  const fields = getCategoryFields(after.category);
  for (const field of fields) {
    push(field.label, detailText(before.details[field.key]), detailText(after.details[field.key]));
  }

  push("Status", VENDOR_STATUS_META[before.status].label, VENDOR_STATUS_META[after.status].label);
  push("Rejection reason", text(before.rejectionReason), text(after.rejectionReason));
  push("Verified", before.verified ? "Yes" : "No", after.verified ? "Yes" : "No");
  push("Plan", before.plan, after.plan);

  if (!sameList(before.photos, after.photos)) push("Gallery photos", `${before.photos.length}`, `${after.photos.length}`);
  if (before.profilePhoto !== after.profilePhoto) push("Profile photo", before.profilePhoto ? "set" : dash, after.profilePhoto ? "changed" : "removed");

  const beforePrices = new Map(before.prices.map((p) => [p.catalogItemId, p]));
  const afterPrices = new Map(after.prices.map((p) => [p.catalogItemId, p]));
  for (const [id, p] of afterPrices) {
    const old = beforePrices.get(id);
    if (!old) push(`Rate added: ${p.name}`, dash, rate(p));
    else if (rate(old) !== rate(p)) push(`Rate: ${p.name}`, rate(old), rate(p));
    else if (text(old.note) !== text(p.note)) push(`Note: ${p.name}`, text(old.note), text(p.note));
  }
  for (const [id, p] of beforePrices) if (!afterPrices.has(id)) push(`Rate removed: ${p.name}`, rate(p), dash);

  return out;
}

/** One-line summary: "Changed phone, shop area, 2 rates". */
export function summarize(changes: ActivityChange[]) {
  if (!changes.length) return "Saved with no changes";
  const names = changes.slice(0, 4).map((c) => c.field.replace(/^Rate (added|removed): /, "rate: ").toLowerCase());
  const more = changes.length - names.length;
  return `Changed ${names.join(", ")}${more > 0 ? ` and ${more} more` : ""}`;
}
