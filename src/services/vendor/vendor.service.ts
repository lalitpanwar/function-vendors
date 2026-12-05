import type { Prisma } from "@prisma/client";
import cloudinary, { cloudinaryFolders } from "@/lib/cloudinary";
import { fail, invalid, ok } from "@/lib/result";
import { randomSuffix, slugify } from "@/lib/slug";
import { AREA_META, CATEGORY_META, VENDOR_STATUS_META } from "@/lib/taxonomy";
import { buildDetailsSchema } from "@/lib/vendor-fields";
import { createActivity, type NewActivity } from "@/repositories/vendor/activity.repository";
import { diffVendor, summarize, type Snapshot } from "./vendor-diff";
import { findCatalogItemBySlug, findCatalogItemsByIds, createCatalogItem } from "@/repositories/vendor/catalog.repository";
import {
  createVendorRecord,
  findDuplicateVendor,
  findVendorExists,
  findVendorById,
  findVendorBySlug,
  patchVendor,
  updateVendorRecord,
  type VendorWriteData,
} from "@/repositories/vendor/vendor.repository";
import { catalogProposalSchema, vendorInputSchema, type VendorInput } from "@/validations/vendor/vendor.schema";

export type Actor = { id: string; name: string; permissions: string[] };

/** The change log must never break a save: a failed log write is reported and ignored. */
async function logActivity(entry: NewActivity) {
  try {
    await createActivity(entry);
  } catch (error) {
    console.error("vendor activity log failed", error);
  }
}

type SavedVendor = NonNullable<Awaited<ReturnType<typeof findVendorById>>>;

function snapshotOf(vendor: SavedVendor): Snapshot {
  return {
    name: vendor.name,
    category: vendor.category,
    phone: vendor.phone,
    whatsapp: vendor.whatsapp,
    area: vendor.area,
    address: vendor.address,
    serviceArea: vendor.serviceArea,
    functions: vendor.functions,
    description: vendor.description,
    source: vendor.source,
    details: (vendor.details ?? {}) as Record<string, unknown>,
    status: vendor.status,
    rejectionReason: vendor.rejectionReason,
    verified: vendor.verified,
    plan: vendor.plan,
    photos: vendor.photos,
    profilePhoto: vendor.profilePhoto,
    prices: vendor.prices.map((p) => ({ catalogItemId: p.catalogItemId, name: p.catalogItem.name, min: p.min, max: p.max, unit: p.unit, note: p.note })),
  };
}

const can = (actor: Actor, permission: string) => actor.permissions.includes(permission);

/** Flatten Zod issues to { "prices.0.min": "msg" } for the form. */
function flattenIssues(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

async function uniqueSlug(input: Pick<VendorInput, "name" | "category" | "area">) {
  const base =
    [slugify(input.name) || CATEGORY_META[input.category].slug, AREA_META[input.area].slug].join("-") || "vendor";
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = `${base}-${randomSuffix()}`;
    if (!(await findVendorBySlug(slug))) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

/** Validates everything the form sends, including category details and catalog picks. */
async function parseVendor(raw: unknown, actor: Actor, vendorId: string | undefined) {
  const parsed = vendorInputSchema.safeParse(raw);
  if (!parsed.success) return { error: invalid(flattenIssues(parsed.error.issues)) };
  const input = parsed.data;

  const details = buildDetailsSchema(input.category).safeParse(input.details);
  if (!details.success) {
    const errors = flattenIssues(details.error.issues);
    return { error: invalid(Object.fromEntries(Object.entries(errors).map(([k, v]) => [`details.${k}`, v]))) };
  }

  // Every photo must sit in THIS vendor's own Cloudinary folder: nobody can attach another vendor's image.
  const allPhotos = [...input.photos, ...(input.profilePhoto ? [input.profilePhoto] : [])];
  const folder = vendorId ? `${cloudinaryFolders.vendor(vendorId)}/` : null;
  if (allPhotos.length && (!folder || allPhotos.some((id) => !id.startsWith(folder) || id.includes("..")))) {
    return { error: invalid({ photos: "This photo is not in the right place. Upload it again." }) };
  }

  const items = input.prices.length ? await findCatalogItemsByIds(input.prices.map((p) => p.catalogItemId)) : [];
  const byId = new Map(items.map((item) => [item.id, item]));
  for (const [index, price] of input.prices.entries()) {
    const item = byId.get(price.catalogItemId);
    const usable =
      item && item.isActive && item.category === input.category && (item.isApproved || item.proposedById === actor.id || can(actor, "APPROVE_VENDORS"));
    if (!usable) {
      return {
        error: invalid({
          [`prices.${index}.catalogItemId`]: "This item doesn't belong to this category. Choose again.",
        }),
      };
    }
  }
  return { input: { ...input, details: details.data as Prisma.InputJsonObject } };
}

type Duplicate = { id: string; name: string };

/** One message and one shape for "this phone + category is taken", with the id so the form can link to it. */
function duplicateFail(existing?: Duplicate | null) {
  return fail(
    existing ? `"${existing.name}" already exists with this number in this category.` : "A vendor with this number already exists in this category.",
    { phone: "This vendor already exists.", ...(existing ? { duplicateId: existing.id } : {}) },
  );
}

const isUniqueViolation = (error: unknown) => (error as { code?: string } | null)?.code === "P2002";

export async function createVendor(raw: unknown, actor: Actor) {
  if (!can(actor, "MANAGE_VENDORS")) return fail("You don't have permission to add vendors.");

  // The form picks the id up front so photos can be uploaded into vendors/<id>/ before the first save.
  const draftId = (raw as { id?: unknown } | null)?.id;
  const newId = typeof draftId === "string" && draftId ? draftId : undefined;
  if (newId && (await findVendorExists(newId))) return fail("This vendor was already saved. Refresh the page.");

  const { input, error } = await parseVendor(raw, actor, newId);
  if (error) return error;

  const duplicate = await findDuplicateVendor(input.phone, input.category);
  if (duplicate) {
    return duplicateFail(duplicate);
  }

  const canApprove = can(actor, "APPROVE_VENDORS");
  const canVerify = can(actor, "VERIFY_VENDORS");
  const status = canApprove ? (input.status ?? "APPROVED") : "PENDING";

  const data: VendorWriteData = {
    ...(newId ? { id: newId } : {}),
    photos: input.photos,
    profilePhoto: input.profilePhoto ?? null,
    name: input.name,
    slug: await uniqueSlug(input),
    category: input.category,
    phone: input.phone,
    whatsapp: input.whatsapp ?? null,
    area: input.area,
    address: input.address ?? null,
    serviceArea: input.serviceArea,
    functions: input.functions,
    description: input.description ?? null,
    source: input.source ?? null,
    details: input.details,
    verified: canVerify ? (input.verified ?? false) : false,
    plan: canVerify ? (input.plan ?? "FREE") : "FREE",
    status,
    rejectionReason: status === "REJECTED" ? (input.rejectionReason ?? null) : null,
    createdById: actor.id,
    approvedById: status === "APPROVED" ? actor.id : null,
    approvedAt: status === "APPROVED" ? new Date() : null,
  };

  let vendor;
  try {
    vendor = await createVendorRecord(data, input.prices);
  } catch (error) {
    // Two saves at the same moment: the database index catches what the check above missed.
    if (isUniqueViolation(error)) return duplicateFail(await findDuplicateVendor(input.phone, input.category));
    throw error;
  }
  await logActivity({
    vendorId: vendor.id,
    vendorName: input.name,
    actorId: actor.id,
    actorName: actor.name,
    action: "CREATED",
    summary: status === "APPROVED" ? "Added the vendor and published it" : "Added the vendor, waiting for approval",
  });
  return ok(status === "APPROVED" ? "Vendor added." : "Vendor added. It goes live after an admin approves it.", vendor);
}

export async function updateVendor(id: string, raw: unknown, actor: Actor) {
  if (!can(actor, "MANAGE_VENDORS")) return fail("You don't have permission to edit vendors.");

  const existing = await findVendorById(id);
  if (!existing) return fail("Vendor not found.");

  const canApprove = can(actor, "APPROVE_VENDORS");
  const canVerify = can(actor, "VERIFY_VENDORS");

  // Without approval rights: only your own vendor that is not live yet.
  if (!canApprove && !(existing.createdById === actor.id && existing.status !== "APPROVED")) {
    return fail("You can't edit this vendor. You can edit only your own pending or rejected vendors.");
  }

  const { input, error } = await parseVendor(raw, actor, id);
  if (error) return error;

  const duplicate = await findDuplicateVendor(input.phone, input.category, id);
  if (duplicate) {
    return duplicateFail(duplicate);
  }

  const status = canApprove ? (input.status ?? existing.status) : "PENDING";
  const becomesApproved = status === "APPROVED" && existing.status !== "APPROVED";

  const data: Partial<Omit<VendorWriteData, "id">> = {
    photos: input.photos,
    profilePhoto: input.profilePhoto ?? null,
    name: input.name,
    category: input.category,
    phone: input.phone,
    whatsapp: input.whatsapp ?? null,
    area: input.area,
    address: input.address ?? null,
    serviceArea: input.serviceArea,
    functions: input.functions,
    description: input.description ?? null,
    source: input.source ?? null,
    details: input.details,
    status,
    rejectionReason: status === "REJECTED" ? (input.rejectionReason ?? null) : null,
    ...(canVerify ? { verified: input.verified ?? existing.verified, plan: input.plan ?? existing.plan } : {}),
    ...(becomesApproved ? { approvedById: actor.id, approvedAt: new Date() } : {}),
    ...(status !== "APPROVED" ? { approvedById: null, approvedAt: null } : {}),
  };

  let vendor;
  try {
    vendor = await updateVendorRecord(id, data, input.prices);
  } catch (error) {
    if (isUniqueViolation(error)) return duplicateFail(await findDuplicateVendor(input.phone, input.category, id));
    throw error;
  }

  const catalogNames = new Map((await findCatalogItemsByIds(input.prices.map((p) => p.catalogItemId))).map((item) => [item.id, item.name]));
  const before = snapshotOf(existing);
  const after: Snapshot = {
    ...before,
    name: input.name,
    category: input.category,
    phone: input.phone,
    whatsapp: input.whatsapp ?? null,
    area: input.area,
    address: input.address ?? null,
    serviceArea: input.serviceArea,
    functions: input.functions,
    description: input.description ?? null,
    source: input.source ?? null,
    details: (input.details ?? {}) as Record<string, unknown>,
    status,
    rejectionReason: status === "REJECTED" ? (input.rejectionReason ?? null) : null,
    verified: canVerify ? (input.verified ?? existing.verified) : existing.verified,
    plan: canVerify ? (input.plan ?? existing.plan) : existing.plan,
    photos: input.photos,
    profilePhoto: input.profilePhoto ?? null,
    prices: input.prices.map((p) => ({ catalogItemId: p.catalogItemId, name: catalogNames.get(p.catalogItemId) ?? "Item", min: p.min, max: p.max ?? null, unit: p.unit, note: p.note || null })),
  };
  const changes = diffVendor(before, after);
  if (changes.length) {
    await logActivity({
      vendorId: id,
      vendorName: input.name,
      actorId: actor.id,
      actorName: actor.name,
      action: becomesApproved ? "APPROVED" : status === "REJECTED" && existing.status !== "REJECTED" ? "REJECTED" : "UPDATED",
      summary: summarize(changes),
      changes,
    });
  }

  // Best effort: delete images that were removed in the form so Cloudinary does not fill up.
  const keep = new Set([...input.photos, ...(input.profilePhoto ? [input.profilePhoto] : [])]);
  const removed = [...existing.photos, ...(existing.profilePhoto ? [existing.profilePhoto] : [])].filter((p) => !keep.has(p));
  for (const publicId of new Set(removed)) {
    cloudinary.uploader.destroy(publicId).catch(() => undefined);
  }

  return ok("Vendor saved.", { ...vendor, previous: { slug: existing.slug, category: existing.category, area: existing.area, status: existing.status } });
}

/** Staff cannot find a service/product in the catalog: propose one. */
export async function proposeCatalogItem(raw: unknown, actor: Actor) {
  if (!can(actor, "MANAGE_VENDORS")) return fail("You don't have permission to do this.");

  const parsed = catalogProposalSchema.safeParse(raw);
  if (!parsed.success) return invalid(flattenIssues(parsed.error.issues));
  const { category, kind, name, defaultUnit } = parsed.data;

  const slug = slugify(name) || `item-${randomSuffix(6)}`;
  const existing = await findCatalogItemBySlug(category, slug);
  if (existing) {
    if (!existing.isActive) return fail("This item is disabled.");
    return ok("This item is already in the list.", existing);
  }

  const item = await createCatalogItem({
    category,
    kind,
    name,
    slug,
    defaultUnit,
    isApproved: can(actor, "APPROVE_VENDORS"),
    proposedById: actor.id,
  });
  return ok(item.isApproved ? "Item added to the list." : "Item added. It becomes visible to everyone once an admin approves it.", item);
}

export type QuickChange = { type: "approve" } | { type: "reject"; reason?: string } | { type: "verified"; value: boolean };

/** One-click changes from the vendor list. Same permissions as the full form. */
export async function quickChangeVendor(id: string, change: QuickChange, actor: Actor) {
  const existing = await findVendorById(id);
  if (!existing) return fail("Vendor not found.");

  if (change.type === "verified") {
    if (!can(actor, "VERIFY_VENDORS")) return fail("You don't have permission to verify vendors.");
    const vendor = await patchVendor(id, { verified: Boolean(change.value) });
    await logActivity({ vendorId: id, vendorName: existing.name, actorId: actor.id, actorName: actor.name, action: change.value ? "VERIFIED" : "UNVERIFIED", summary: change.value ? "Marked as verified" : "Removed the verified mark" });
    return ok(change.value ? "Marked as verified." : "Verified mark removed.", vendor);
  }

  if (!can(actor, "APPROVE_VENDORS")) return fail("You don't have permission to approve or reject vendors.");
  if (change.type === "approve") {
    const vendor = await patchVendor(id, { status: "APPROVED", rejectionReason: null, approvedById: actor.id, approvedAt: new Date() });
    await logActivity({ vendorId: id, vendorName: existing.name, actorId: actor.id, actorName: actor.name, action: "APPROVED", summary: "Approved, now live on the site" });
    return ok("Vendor approved. It is now live on the site.", vendor);
  }
  const reason = change.reason?.trim().slice(0, 200) || null;
  const vendor = await patchVendor(id, { status: "REJECTED", rejectionReason: reason, approvedById: null, approvedAt: null });
  await logActivity({ vendorId: id, vendorName: existing.name, actorId: actor.id, actorName: actor.name, action: "REJECTED", summary: reason ? `Rejected: ${reason}` : "Rejected", changes: [{ field: "Status", from: VENDOR_STATUS_META[existing.status].label, to: "Rejected" }] });
  return ok("Vendor rejected.", vendor);
}
