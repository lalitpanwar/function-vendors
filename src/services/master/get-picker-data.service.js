/**
 * ----------------------------------
 * File: get-picker-data.service.js
 *
 * Purpose: master data for form pickers (location cascade, profession/service catalog)
 *
 * RESPONSIBILITIES:
 * - Fetch all States/Cities/Localities
 * - Fetch all Professions with their Services
 *
 * NOTE:
 * Cached (see lib/master-data-cache.js). No Prisma queries here.
 * ----------------------------------
 */

import { unstable_cache } from "next/cache";
import { findAllLocationData } from "@/repositories/master/location.repository";
import { findProfessions } from "@/repositories/master/profession.repository";
import { MASTER_DATA_REVALIDATE_SECONDS, MASTER_DATA_TAG } from "@/lib/master-data-cache";

const CACHE_OPTIONS = { tags: [MASTER_DATA_TAG], revalidate: MASTER_DATA_REVALIDATE_SECONDS };

export const getLocationPickerData = unstable_cache(
  async () => findAllLocationData(),
  ["picker-locations"],
  CACHE_OPTIONS
);

export const getProfessionPickerData = unstable_cache(
  async () => {
    const professions = await findProfessions();

    return professions.map((profession) => ({
      ...profession,
      professionServices: profession.professionServices.map((service) => ({
        ...service,
        price: service.price ? Number(service.price) : null,
      })),
    }));
  },
  ["picker-professions"],
  CACHE_OPTIONS
);
