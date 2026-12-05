import { z } from "zod";
import { AREAS, CATEGORIES, FUNCTIONS, PRICE_KINDS, VENDOR_STATUSES } from "@/lib/taxonomy";
import { normalizePhone } from "@/lib/phone";

const phone = z
  .string()
  .trim()
  .transform((value, ctx) => {
    const normalized = normalizePhone(value);
    if (!normalized) {
      ctx.addIssue({ code: "custom", message: "Enter a valid 10-digit mobile number." });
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
    catalogItemId: z.string().trim().min(1, "Choose an item."),
    min: z.number({ message: "Enter the rate." }).int("Enter a whole number of rupees.").min(0, "Rate can't be below 0.").max(10_000_000),
    max: z.number().int().min(0).max(10_000_000).nullable().optional(),
    unit: z.string().trim().min(1, "Enter a unit (e.g. per function).").max(40),
    note: optionalText(200),
  })
  .refine((item) => item.max == null || item.max >= item.min, {
    message: "Max rate can't be lower than min rate.",
    path: ["max"],
  });

export const MAX_VENDOR_PHOTOS = 8;

// A Cloudinary public_id: letters, digits, _ - and / only.
const publicId = z.string().trim().min(5).max(200).regex(/^[A-Za-z0-9_\-/]+$/, "Invalid photo.");

export const vendorInputSchema = z.object({
  // Draft id chosen by the form so photos can be uploaded into vendors/<id>/ before saving. Create only.
  id: z.string().regex(/^[a-z0-9]{20,40}$/, "Invalid id.").optional(),
  photos: z.array(publicId).max(MAX_VENDOR_PHOTOS, `Max ${MAX_VENDOR_PHOTOS} photos.`).default([]),
  profilePhoto: publicId.nullable().optional(),
  name: z.string().trim().min(2, "Enter a name.").max(100),
  category: z.enum(CATEGORIES, { message: "Choose a category." }),
  phone,
  whatsapp: z
    .string()
    .trim()
    .optional()
    .transform((value, ctx) => {
      if (!value) return undefined;
      const normalized = normalizePhone(value);
      if (!normalized) {
        ctx.addIssue({ code: "custom", message: "Enter a valid 10-digit WhatsApp number." });
        return z.NEVER;
      }
      return normalized;
    }),
  area: z.enum(AREAS, { message: "Choose an area." }),
  address: optionalText(300),
  serviceArea: z.array(z.enum(AREAS)).default([]),
  functions: z.array(z.enum(FUNCTIONS)).default([]),
  description: optionalText(5000),
  source: optionalText(120),
  details: z.record(z.string(), z.unknown()).default({}),
  prices: z
    .array(priceItemSchema)
    .max(60, "Bahut zyada items.")
    .default([])
    .refine((items) => new Set(items.map((item) => item.catalogItemId)).size === items.length, {
      message: "An item can't be added twice.",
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
  name: z.string().trim().min(2, "Enter a name.").max(80),
  defaultUnit: optionalText(40),
});
