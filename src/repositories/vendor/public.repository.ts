import type { Area, Category, Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";

// Everything on the public site reads only APPROVED vendors.
const live = { status: "APPROVED" } as const;

const cardSelect = {
  id: true,
  name: true,
  slug: true,
  category: true,
  area: true,
  phone: true,
  whatsapp: true,
  verified: true,
  plan: true,
  description: true,
  functions: true,
  photos: true,
  profilePhoto: true,
  details: true,
  prices: {
    select: { min: true, max: true, unit: true, catalogItem: { select: { name: true, kind: true } } },
    orderBy: { catalogItem: { sortOrder: "asc" } },
  },
} satisfies Prisma.VendorSelect;

export type VendorCardData = Prisma.VendorGetPayload<{ select: typeof cardSelect }>;

export async function listLiveVendors(where: { category?: Category; area?: Area } = {}) {
  return prisma.vendor.findMany({
    where: { ...live, ...where },
    select: cardSelect,
    // FEATURED first, then verified, then most recently updated.
    orderBy: [{ plan: "desc" }, { verified: "desc" }, { updatedAt: "desc" }],
  });
}

/** Vendors for the home page: featured first, then verified, then newest. */
export async function listFeaturedVendors(take = 12) {
  return prisma.vendor.findMany({
    where: live,
    select: cardSelect,
    orderBy: [{ plan: "desc" }, { verified: "desc" }, { updatedAt: "desc" }],
    take,
  });
}

/** Same category, other vendors: the ones in this area first, then featured and verified. */
export async function listRelatedVendors(vendor: { id: string; category: Category; area: Area }, take = 3) {
  const query = (area: Prisma.VendorWhereInput["area"], limit: number) =>
    prisma.vendor.findMany({
      where: { ...live, category: vendor.category, id: { not: vendor.id }, area },
      select: cardSelect,
      orderBy: [{ plan: "desc" }, { verified: "desc" }, { updatedAt: "desc" }],
      take: limit,
    });
  const near = await query(vendor.area, take);
  return near.length >= take ? near : [...near, ...(await query({ not: vendor.area }, take - near.length))];
}

export async function findLiveVendorBySlug(slug: string) {
  return prisma.vendor.findFirst({
    where: { slug, ...live },
    include: {
      prices: { include: { catalogItem: { select: { name: true, kind: true } } }, orderBy: { catalogItem: { sortOrder: "asc" } } },
    },
  });
}

export async function countLiveByCategory() {
  const rows = await prisma.vendor.groupBy({ by: ["category"], where: live, _count: { _all: true } });
  return new Map(rows.map((r) => [r.category, r._count._all]));
}

export async function countLiveByArea() {
  const rows = await prisma.vendor.groupBy({ by: ["area"], where: live, _count: { _all: true } });
  return new Map(rows.map((r) => [r.area, r._count._all]));
}

export async function countLiveByCategoryInArea(area: Area) {
  const rows = await prisma.vendor.groupBy({ by: ["category"], where: { ...live, area }, _count: { _all: true } });
  return new Map(rows.map((r) => [r.category, r._count._all]));
}

export async function countLiveByAreaInCategory(category: Category) {
  const rows = await prisma.vendor.groupBy({ by: ["area"], where: { ...live, category }, _count: { _all: true } });
  return new Map(rows.map((r) => [r.area, r._count._all]));
}

/** Every (area, category) pair with at least one live vendor, with the latest change. */
export async function listLivePairs() {
  const rows = await prisma.vendor.groupBy({ by: ["area", "category"], where: live, _max: { updatedAt: true } });
  return rows.map((r) => ({ area: r.area, category: r.category, updatedAt: r._max.updatedAt }));
}

export async function listLiveVendorSlugs() {
  return prisma.vendor.findMany({ where: live, select: { slug: true, updatedAt: true } });
}

/** Phone numbers of a live vendor. Only read when a visitor taps Call / WhatsApp, so they are not in the page HTML. */
export async function findLiveVendorContact(slug: string) {
  return prisma.vendor.findFirst({ where: { slug, ...live }, select: { name: true, phone: true, whatsapp: true } });
}
