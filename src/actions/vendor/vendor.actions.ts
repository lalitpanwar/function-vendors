"use server";

import { revalidatePath } from "next/cache";
import { fail } from "@/lib/result";
import { getAccess } from "@/lib/access";
import { AREA_META, CATEGORY_META } from "@/lib/taxonomy";
import { createVendor, proposeCatalogItem, quickChangeVendor, updateVendor, type QuickChange } from "@/services/vendor/vendor.service";

// Server Actions are public POST endpoints: every one starts with the live
// session + permission check (inside the service, from the actor built here).
async function getActor() {
  const access = await getAccess();
  return access ? { id: access.userId, name: access.userName, permissions: access.permissions } : null;
}

type Revalidatable = { slug: string; category: keyof typeof CATEGORY_META; area: keyof typeof AREA_META; status: string };

/** Pages that show a vendor: its own page, category x area, category and area pages. */
function revalidateVendorPages(vendor: Revalidatable) {
  const category = CATEGORY_META[vendor.category].slug;
  const area = AREA_META[vendor.area].slug;
  revalidatePath("/dashboard/manage/vendors");
  revalidatePath(`/vendor/${vendor.slug}`);
  revalidatePath(`/${area}/${category}`);
  revalidatePath(`/${category}`);
  revalidatePath(`/area/${area}`);
}

export async function createVendorAction(raw: unknown) {
  const actor = await getActor();
  if (!actor) return fail("Please sign in again.");

  const result = await createVendor(raw, actor);
  if (result.success && result.data) revalidateVendorPages(result.data as Revalidatable);
  return result;
}

export async function updateVendorAction(id: string, raw: unknown) {
  const actor = await getActor();
  if (!actor) return fail("Please sign in again.");
  if (typeof id !== "string" || !id) return fail("Invalid vendor.");

  const result = await updateVendor(id, raw, actor);
  if (result.success && result.data) {
    const { previous, ...current } = result.data as Revalidatable & { previous: Revalidatable };
    revalidateVendorPages(current);
    // The old category/area pages must refresh too when they changed.
    if (previous.category !== current.category || previous.area !== current.area) revalidateVendorPages(previous);
    revalidatePath(`/dashboard/manage/vendors/${id}`);
  }
  return result;
}

export async function proposeCatalogItemAction(raw: unknown) {
  const actor = await getActor();
  if (!actor) return fail("Please sign in again.");
  return proposeCatalogItem(raw, actor);
}

export async function quickChangeVendorAction(id: string, change: QuickChange) {
  const actor = await getActor();
  if (!actor) return fail("Please sign in again.");
  if (typeof id !== "string" || !id) return fail("Invalid vendor.");

  const result = await quickChangeVendor(id, change, actor);
  if (result.success && result.data) revalidateVendorPages(result.data as Revalidatable);
  return result;
}
