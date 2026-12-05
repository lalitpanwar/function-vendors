/**
 * -------------------------------
 * File: lead.repository.js
 *
 * Purpose: Database operations for Lead (a customer's call/callback
 * request to a professional for a specific service).
 *
 * RESPONSIBILITIES:
 * - Find Leads (list, for staff monitoring)
 * - Find Leads for one Professional (self-service)
 * - Find Leads for one Customer (self-service)
 *
 * NOTE: No business logic here.
 * -------------------------------
 */

import prisma from "@/lib/prisma";

export async function findLeads() {
  return prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      customer: true,
      professional: { include: { user: true } },
      professionalService: {
        include: {
          service: { include: { profession: true } },
        },
      },
    },
  });
}

export async function findLeadsByProfessionalId(professionalId, { take } = {}) {
  return prisma.lead.findMany({
    where: { professionalId },
    orderBy: { createdAt: "desc" },
    take,
    include: {
      customer: true,
      professionalService: {
        include: {
          service: { include: { profession: true } },
        },
      },
    },
  });
}

export async function findLeadsByCustomerId(customerId, { take } = {}) {
  return prisma.lead.findMany({
    where: { customerId },
    orderBy: { createdAt: "desc" },
    take,
    include: {
      professional: { include: { user: true } },
      professionalService: {
        include: {
          service: { include: { profession: true } },
        },
      },
    },
  });
}
