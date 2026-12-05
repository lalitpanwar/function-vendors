import type { Area, Category } from "@prisma/client";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";

export const vendorPath = (slug: string) => `/vendor/${slug}`;
export const categoryPath = (category: Category) => `/${CATEGORY_META[category].slug}`;
export const areaPath = (area: Area) => `/area/${AREA_META[area].slug}`;
export const listingPath = (area: Area, category: Category) => `/${AREA_META[area].slug}/${CATEGORY_META[category].slug}`;

export const categoryFromSlug = (slug: string) => CATEGORIES.find((c) => CATEGORY_META[c].slug === slug);
export const areaFromSlug = (slug: string) => AREAS.find((a) => AREA_META[a].slug === slug);

export const whatsappLink = (number: string, text?: string) =>
  `https://wa.me/91${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
