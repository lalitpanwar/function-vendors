import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";

const withPrices = {
  prices: { include: { catalogItem: { select: { id: true, name: true, kind: true } } }, orderBy: { catalogItem: { sortOrder: "asc" } } },
} satisfies Prisma.VendorInclude;

export async function findVendorById(id: string) {
  return prisma.vendor.findUnique({ where: { id }, include: withPrices });
}

export async function findVendorBySlug(slug: string) {
  return prisma.vendor.findUnique({ where: { slug }, select: { id: true } });
}

/** Another vendor with the same phone in the same category (probable duplicate). */
export async function findDuplicateVendor(phone: string, category: Prisma.VendorWhereInput["category"], excludeId?: string) {
  return prisma.vendor.findFirst({
    where: { phone, category, ...(excludeId ? { id: { not: excludeId } } : {}) },
    select: { id: true, name: true, status: true },
  });
}

export async function listVendors() {
  return prisma.vendor.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      area: true,
      phone: true,
      status: true,
      verified: true,
      plan: true,
      updatedAt: true,
      createdById: true,
      profilePhoto: true,
      photos: true,
      _count: { select: { prices: true } },
    },
  });
}

type PriceRow = { catalogItemId: string; min: number; max?: number | null; unit: string; note?: string };

export type VendorWriteData = Omit<Prisma.VendorUncheckedCreateInput, "prices" | "createdAt" | "updatedAt">;

const priceCreate = (prices: PriceRow[]) => ({
  create: prices.map((p) => ({ catalogItemId: p.catalogItemId, min: p.min, max: p.max ?? null, unit: p.unit, note: p.note })),
});

export async function findVendorExists(id: string) {
  return (await prisma.vendor.count({ where: { id } })) > 0;
}

export async function createVendorRecord(data: VendorWriteData, prices: PriceRow[]) {
  return prisma.vendor.create({
    data: { ...data, prices: priceCreate(prices) },
    select: { id: true, slug: true, category: true, area: true, status: true },
  });
}

/** Change a few columns without touching prices. */
export async function patchVendor(id: string, data: Prisma.VendorUncheckedUpdateInput) {
  return prisma.vendor.update({ where: { id }, data, select: { id: true, slug: true, category: true, area: true, status: true } });
}

export async function updateVendorRecord(id: string, data: Partial<Omit<VendorWriteData, "id">>, prices: PriceRow[]) {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.priceItem.deleteMany({ where: { vendorId: id } });
    return tx.vendor.update({
      where: { id },
      data: { ...(data as Prisma.VendorUncheckedUpdateInput), prices: priceCreate(prices) },
      select: { id: true, slug: true, category: true, area: true, status: true },
    });
  });
}
