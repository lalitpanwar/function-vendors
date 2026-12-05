import type { VendorCardData } from "@/repositories/vendor/public.repository";

export type RateSummary = { name: string; unit: string; min: number; max: number; vendors: number };

/** Min-max per item and unit across vendors ("Bridal makeup, per function: 5000-15000"). Most common items first. */
export function summarizeRates(vendors: VendorCardData[], limit = 4): RateSummary[] {
  const map = new Map<string, RateSummary>();
  for (const vendor of vendors) {
    for (const price of vendor.prices) {
      const key = `${price.catalogItem.name}|${price.unit}`;
      const top = price.max ?? price.min;
      const entry = map.get(key);
      if (entry) {
        entry.min = Math.min(entry.min, price.min);
        entry.max = Math.max(entry.max, top);
        entry.vendors += 1;
      } else {
        map.set(key, { name: price.catalogItem.name, unit: price.unit, min: price.min, max: top, vendors: 1 });
      }
    }
  }
  return [...map.values()].sort((a, b) => b.vendors - a.vendors).slice(0, limit);
}
