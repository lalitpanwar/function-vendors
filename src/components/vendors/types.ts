import type { Area, Category, FunctionType, PriceKind, VendorStatus } from "@prisma/client";

/** A catalog item as the form needs it (serializable). */
export type CatalogOption = {
  id: string;
  category: Category;
  kind: PriceKind;
  name: string;
  defaultUnit: string | null;
  isApproved: boolean;
};

export type PriceRowState = {
  key: string;
  catalogItemId: string;
  min: string;
  max: string;
  unit: string;
  note: string;
};

export type VendorFormState = {
  name: string;
  category: Category | "";
  phone: string;
  whatsapp: string;
  sameWhatsapp: boolean;
  area: Area | "";
  address: string;
  serviceArea: Area[];
  functions: FunctionType[];
  description: string;
  source: string;
  details: Record<string, unknown>;
  prices: PriceRowState[];
  status: VendorStatus;
  rejectionReason: string;
  verified: boolean;
  plan: "FREE" | "FEATURED";
  /** Cloudinary public_ids. */
  photos: string[];
  profilePhoto: string | null;
};

export const emptyVendorForm: VendorFormState = {
  name: "",
  category: "",
  phone: "",
  whatsapp: "",
  sameWhatsapp: true,
  area: "",
  address: "",
  serviceArea: [],
  functions: [],
  description: "",
  source: "",
  details: {},
  prices: [],
  status: "APPROVED",
  rejectionReason: "",
  verified: false,
  plan: "FREE",
  photos: [],
  profilePhoto: null,
};

export type FormErrors = Record<string, string>;
