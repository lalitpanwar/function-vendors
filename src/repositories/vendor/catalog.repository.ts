import type { Category, PriceKind } from "@prisma/client";
import prisma from "@/lib/prisma";

/** Catalog items a user may pick: approved ones, plus their own proposals. */
export async function findCatalogForUser(userId: string, includeAllPending = false) {
  return prisma.catalogItem.findMany({
    where: {
      isActive: true,
      ...(includeAllPending ? {} : { OR: [{ isApproved: true }, { proposedById: userId }] }),
    },
    orderBy: [{ category: "asc" }, { kind: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, category: true, kind: true, name: true, defaultUnit: true, isApproved: true },
  });
}

export async function findCatalogItemsByIds(ids: string[]) {
  return prisma.catalogItem.findMany({ where: { id: { in: ids } } });
}

export async function findCatalogItemBySlug(category: Category, slug: string) {
  return prisma.catalogItem.findUnique({ where: { category_slug: { category, slug } } });
}

export async function createCatalogItem(data: {
  category: Category;
  kind: PriceKind;
  name: string;
  slug: string;
  defaultUnit?: string;
  isApproved: boolean;
  proposedById: string;
}) {
  const last = await prisma.catalogItem.findFirst({
    where: { category: data.category, kind: data.kind },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  return prisma.catalogItem.create({ data: { ...data, sortOrder: (last?.sortOrder ?? 0) + 1 } });
}
