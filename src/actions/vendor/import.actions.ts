"use server";

import { revalidatePath } from "next/cache";

import { getAccess } from "@/lib/access";
import { fail, ok } from "@/lib/result";
import { findCatalogForUser } from "@/repositories/vendor/catalog.repository";
import { findDuplicateVendor } from "@/repositories/vendor/vendor.repository";
import { createVendor } from "@/services/vendor/vendor.service";
import { MAX_IMPORT_ROWS, readImportFile, type ParsedVendor } from "@/services/vendor/vendor-sheet";
import { vendorInputSchema } from "@/validations/vendor/vendor.schema";

export type ImportRow = { where: string; name: string; phone: string; rates: number; errors: string[] };
export type ImportReport = { rows: ImportRow[]; fileErrors: string[]; saved: number };

const MAX_BYTES = 3 * 1024 * 1024;

/** Everything that can be checked without writing: field rules and numbers already in the database. */
async function check(vendor: ParsedVendor) {
  const parsed = vendorInputSchema.safeParse(vendor.input);
  if (!parsed.success) {
    // Area problems are already reported in words by the reader.
    for (const issue of parsed.error.issues) if (issue.path[0] !== "area") vendor.errors.push(`${String(issue.path[0])}: ${issue.message}`);
    return;
  }
  const duplicate = await findDuplicateVendor(parsed.data.phone, parsed.data.category);
  if (duplicate) vendor.errors.push(`"${duplicate.name}" is already saved with this number in this category.`);
}

/**
 * mode "check" only reports. mode "save" imports the rows that have no problem, through the same
 * createVendor service as the form (permissions, duplicate rule, change log).
 */
export async function importVendorsAction(form: FormData) {
  // Server Actions are public POST endpoints: permission first.
  const access = await getAccess();
  if (!access?.can("MANAGE_VENDORS")) return fail("You don't have permission to add vendors.");

  const file = form.get("file");
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".xlsx")) return fail("Choose the .xlsx file.");
  if (file.size > MAX_BYTES) return fail("File is larger than 3 MB.");

  let parsed;
  try {
    parsed = await readImportFile(await file.arrayBuffer(), await findCatalogForUser(access.userId, access.can("APPROVE_VENDORS")));
  } catch {
    return fail("Could not read this file. Use the downloaded template.");
  }
  const { vendors, fileErrors } = parsed;
  if (!vendors.length) return fail("No vendor rows found. Fill the category sheets of the template.");
  if (vendors.length > MAX_IMPORT_ROWS) return fail(`Import at most ${MAX_IMPORT_ROWS} vendors at a time.`);

  for (const vendor of vendors) await check(vendor);

  let saved = 0;
  if (form.get("mode") === "save") {
    const actor = { id: access.userId, name: access.userName, permissions: access.permissions };
    const status = form.get("publish") === "yes" ? "APPROVED" : "PENDING";
    for (const vendor of vendors) {
      if (vendor.errors.length) continue;
      const result = await createVendor({ ...vendor.input, status }, actor);
      if (result.success) saved++;
      else vendor.errors.push(result.message);
    }
    revalidatePath("/", "layout");
  }

  const rows: ImportRow[] = vendors.map((v) => ({ where: v.where, name: v.name, phone: v.input.phone, rates: v.input.prices.length, errors: v.errors }));
  return ok("Done.", { rows, fileErrors, saved } satisfies ImportReport);
}
