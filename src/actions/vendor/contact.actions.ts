"use server";

import { fail, ok } from "@/lib/result";
import { findLiveVendorContact } from "@/repositories/vendor/public.repository";

const SLUG = /^[a-z0-9-]{1,120}$/;

/** Returns a vendor's numbers when a visitor taps Call or WhatsApp. Public on purpose; only live vendors. */
export async function getVendorContactAction(slug: string) {
  if (typeof slug !== "string" || !SLUG.test(slug)) return fail("Invalid vendor.");
  const vendor = await findLiveVendorContact(slug);
  if (!vendor) return fail("Vendor not found.");
  return ok("OK", { name: vendor.name, phone: vendor.phone, whatsapp: vendor.whatsapp ?? vendor.phone });
}
