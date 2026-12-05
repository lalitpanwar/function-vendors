import type { Prisma } from "@prisma/client";
import cloudinary, { cloudinaryFolders } from "@/lib/cloudinary";
import { fail, invalid, ok } from "@/lib/result";
import { randomSuffix, slugify } from "@/lib/slug";
import { AREA_META, CATEGORY_META } from "@/lib/taxonomy";
import { buildDetailsSchema } from "@/lib/vendor-fields";
import { findCatalogItemBySlug, findCatalogItemsByIds, createCatalogItem } from "@/repositories/vendor/catalog.repository";
import {
  createVendorRecord,
  findDuplicateVendor,
  findVendorExists,
  findVendorById,
  findVendorBySlug,
  updateVendorRecord,
  type VendorWriteData,
} from "@/repositories/vendor/vendor.repository";
import { catalogProposalSchema, vendorInputSchema, type VendorInput } from "@/validations/vendor/vendor.schema";

export type Actor = { id: string; permissions: string[] };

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
    return { error: invalid({ photos: "Photo galat jagah ki hai. Dobara upload karo." }) };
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
          [`prices.${index}.catalogItemId`]: "Ye item is category ka nahi hai. Dobara chuno.",
        }),
      };
    }
  }
  return { input: { ...input, details: details.data as Prisma.InputJsonObject } };
}

export async function createVendor(raw: unknown, actor: Actor) {
  if (!can(actor, "MANAGE_VENDORS")) return fail("Aapko vendor add karne ki permission nahi hai.");

  // The form picks the id up front so photos can be uploaded into vendors/<id>/ before the first save.
  const draftId = (raw as { id?: unknown } | null)?.id;
  const newId = typeof draftId === "string" && draftId ? draftId : undefined;
  if (newId && (await findVendorExists(newId))) return fail("Ye vendor pehle save ho chuka hai. Page refresh karo.");

  const { input, error } = await parseVendor(raw, actor, newId);
  if (error) return error;

  const duplicate = await findDuplicateVendor(input.phone, input.category);
  if (duplicate) {
    return fail(`Is number se is category me "${duplicate.name}" pehle se hai.`, { phone: "Ye vendor pehle se maujood hai." });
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

  const vendor = await createVendorRecord(data, input.prices);
  return ok(status === "APPROVED" ? "Vendor add ho gaya." : "Vendor add ho gaya. Admin ke approve karne ke baad live hoga.", vendor);
}

export async function updateVendor(id: string, raw: unknown, actor: Actor) {
  if (!can(actor, "MANAGE_VENDORS")) return fail("Aapko vendor edit karne ki permission nahi hai.");

  const existing = await findVendorById(id);
  if (!existing) return fail("Vendor nahi mila.");

  const canApprove = can(actor, "APPROVE_VENDORS");
  const canVerify = can(actor, "VERIFY_VENDORS");

  // Without approval rights: only your own vendor that is not live yet.
  if (!canApprove && !(existing.createdById === actor.id && existing.status !== "APPROVED")) {
    return fail("Ye vendor aap edit nahi kar sakte. Sirf apna pending ya rejected vendor edit hota hai.");
  }

  const { input, error } = await parseVendor(raw, actor, id);
  if (error) return error;

  const duplicate = await findDuplicateVendor(input.phone, input.category, id);
  if (duplicate) {
    return fail(`Is number se is category me "${duplicate.name}" pehle se hai.`, { phone: "Ye vendor pehle se maujood hai." });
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

  const vendor = await updateVendorRecord(id, data, input.prices);

  // Best effort: delete images that were removed in the form so Cloudinary does not fill up.
  const keep = new Set([...input.photos, ...(input.profilePhoto ? [input.profilePhoto] : [])]);
  const removed = [...existing.photos, ...(existing.profilePhoto ? [existing.profilePhoto] : [])].filter((p) => !keep.has(p));
  for (const publicId of new Set(removed)) {
    cloudinary.uploader.destroy(publicId).catch(() => undefined);
  }

  return ok("Vendor save ho gaya.", { ...vendor, previous: { slug: existing.slug, category: existing.category, area: existing.area, status: existing.status } });
}

/** Staff cannot find a service/product in the catalog: propose one. */
export async function proposeCatalogItem(raw: unknown, actor: Actor) {
  if (!can(actor, "MANAGE_VENDORS")) return fail("Aapko ye karne ki permission nahi hai.");

  const parsed = catalogProposalSchema.safeParse(raw);
  if (!parsed.success) return invalid(flattenIssues(parsed.error.issues));
  const { category, kind, name, defaultUnit } = parsed.data;

  const slug = slugify(name) || `item-${randomSuffix(6)}`;
  const existing = await findCatalogItemBySlug(category, slug);
  if (existing) {
    if (!existing.isActive) return fail("Ye item band kiya hua hai.");
    return ok("Ye item pehle se list me hai.", existing);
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
  return ok(item.isApproved ? "Item list me jud gaya." : "Item jud gaya. Admin approve karega to sabko dikhega.", item);
}
