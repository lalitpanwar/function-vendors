import type { Prisma, VendorActivityAction } from "@prisma/client";
import prisma from "@/lib/prisma";

export type ActivityChange = { field: string; from: string; to: string };

export type NewActivity = {
  vendorId: string | null;
  vendorName: string;
  actorId: string;
  actorName: string;
  action: VendorActivityAction;
  summary: string;
  changes?: ActivityChange[];
};

export async function createActivity(entry: NewActivity) {
  return prisma.vendorActivity.create({
    data: { ...entry, changes: (entry.changes ?? []) as unknown as Prisma.InputJsonValue },
  });
}

export async function listActivity(filter: { vendorId?: string; actorId?: string; take?: number }) {
  return prisma.vendorActivity.findMany({
    where: { ...(filter.vendorId ? { vendorId: filter.vendorId } : {}), ...(filter.actorId ? { actorId: filter.actorId } : {}) },
    orderBy: { createdAt: "desc" },
    take: filter.take ?? 200,
  });
}
