import { z } from "zod";
import { AREAS, CATEGORIES, FUNCTIONS, PRICE_KINDS, VENDOR_STATUSES } from "@/lib/taxonomy";
import { normalizePhone } from "@/lib/phone";

const phone = z
  .string()
  .trim()
  .transform((value, ctx) => {
    const normalized = normalizePhone(value);
    if (!normalized) {
      ctx.addIssue({ code: "custom", message: "10 digit ka sahi mobile number daalo." });
      return z.NEVER;
    }
    return normalized;
  });

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Max ${max} characters.`)
    .optional()
    .transform((value) => value || undefined);

export const priceItemSchema = z
  .object({
    catalogItemId: z.string().trim().min(1, "Item chuno."),
    min: z.number({ message: "Rate daalo." }).int("Poora rupaya daalo.").min(0, "Rate 0 se kam nahi ho sakta.").max(10_000_000),
    max: z.number().int().min(0).max(10_000_000).nullable().optional(),
    unit: z.string().trim().min(1, "Unit daalo (jaise per function).").max(40),
    note: optionalText(200),
  })
  .refine((item) => item.max == null || item.max >= item.min, {
    message: "Max rate, min rate se kam nahi ho sakta.",
    path: ["max"],
  });

export const MAX_VENDOR_PHOTOS = 8;

// A Cloudinary public_id: letters, digits, _ - and / only.
const publicId = z.string().trim().min(5).max(200).regex(/^[A-Za-z0-9_\-/]+$/, "Galat photo.");

export const vendorInputSchema = z.object({
  // Draft id chosen by the form so photos can be uploaded into vendors/<id>/ before saving. Create only.
  id: z.string().regex(/^[a-z0-9]{20,40}$/, "Galat id.").optional(),
  photos: z.array(publicId).max(MAX_VENDOR_PHOTOS, `Max ${MAX_VENDOR_PHOTOS} photos.`).default([]),
  profilePhoto: publicId.nullable().optional(),
  name: z.string().trim().min(2, "Naam daalo.").max(100),
  category: z.enum(CATEGORIES, { message: "Category chuno." }),
  phone,
  whatsapp: z
    .string()
    .trim()
    .optional()
    .transform((value, ctx) => {
      if (!value) return undefined;
      const normalized = normalizePhone(value);
      if (!normalized) {
        ctx.addIssue({ code: "custom", message: "10 digit ka sahi WhatsApp number daalo." });
        return z.NEVER;
      }
      return normalized;
    }),
  area: z.enum(AREAS, { message: "Area chuno." }),
  address: optionalText(300),
  serviceArea: z.array(z.enum(AREAS)).default([]),
  functions: z.array(z.enum(FUNCTIONS)).default([]),
  description: optionalText(1000),
  source: optionalText(120),
  details: z.record(z.string(), z.unknown()).default({}),
  prices: z
    .array(priceItemSchema)
    .max(60, "Bahut zyada items.")
    .default([])
    .refine((items) => new Set(items.map((item) => item.catalogItemId)).size === items.length, {
      message: "Ek item do baar nahi jud sakta.",
    }),
  // Honoured only for staff with the matching permission (see vendor.service).
  status: z.enum(VENDOR_STATUSES).optional(),
  rejectionReason: optionalText(300),
  verified: z.boolean().optional(),
  plan: z.enum(["FREE", "FEATURED"]).optional(),
});

export type VendorInput = z.infer<typeof vendorInputSchema>;

export const catalogProposalSchema = z.object({
  category: z.enum(CATEGORIES),
  kind: z.enum(PRICE_KINDS),
  name: z.string().trim().min(2, "Naam daalo.").max(80),
  defaultUnit: optionalText(40),
});
