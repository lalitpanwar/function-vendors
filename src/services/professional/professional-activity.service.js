/**
 * ----------------------------------
 * File: professional-activity.service.js
 *
 * Purpose: write + read the audit trail of a professional's profile — who
 * (staff member or the professional) changed what, and when.
 *
 * RESPONSIBILITIES:
 * - Resolve the acting user from the session (name + STAFF/PROFESSIONAL)
 * - Build readable summaries ("Experience: 3 → 5 yrs", "Electrician, Plumber")
 * - Never let a logging failure break the action that triggered it
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { auth } from "@/auth";
import { isStaff } from "@/middleware/role";
import { getLiveAccess } from "@/lib/rbac";
import {
  createProfessionalActivity,
  findActivityForProfessional,
  findCityNames,
  findLocalityNames,
  findProfessionNames,
  findRecentActivity,
  findServiceNames,
} from "@/repositories/professional/professional-activity.repository";

async function resolveActor() {
  const session = await auth();
  if (!session?.user?.id) return { actorUserId: null, actorName: "System", actorType: "SYSTEM" };
  // Shares the per-request access lookup with the permission check.
  const { user, roles } = await getLiveAccess();
  return {
    actorUserId: session.user.id,
    actorName: user?.name || user?.phone || session.user.name || "Unknown",
    actorType: isStaff(roles) ? "STAFF" : "PROFESSIONAL",
  };
}

/**
 * Record one activity. Call AFTER the change succeeded. Swallows errors —
 * an audit-log hiccup must never turn a saved change into a failure.
 */
export async function logProfessionalActivity(professionalId, action, summary, details = null) {
  if (!professionalId) return;
  try {
    const actor = await resolveActor();
    await createProfessionalActivity({ professionalId, action, summary, details, ...actor });
  } catch (error) {
    console.error("[activity] failed to log", action, error);
  }
}

/** Same as logProfessionalActivity, for an explicit actor (e.g. OTP signup, before a session exists). */
export async function logProfessionalActivityAs(professionalId, actor, action, summary, details = null) {
  try {
    await createProfessionalActivity({ professionalId, action, summary, details, ...actor });
  } catch (error) {
    console.error("[activity] failed to log", action, error);
  }
}

export async function getProfessionalActivity(professionalId, take = 50) {
  return findActivityForProfessional(professionalId, take);
}

export async function getRecentActivity({ take = 300, days } = {}) {
  const since = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000) : undefined;
  return findRecentActivity({ take, since });
}

// ---------- summary builders ----------

const PROFILE_FIELDS = [
  { key: "name", label: "Name" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "experience", label: "Experience", suffix: " yrs" },
  { key: "bio", label: "Bio", long: true },
];

function norm(value) {
  return value === null || value === undefined || value === "" ? null : String(value).trim();
}

/**
 * Field-level diff for the basic-info form.
 * @param before {name, phone, email, experience, bio}
 * @param after  same shape (raw validated form data)
 * @returns {{ summary: string, changes: object[] } | null} null when nothing changed
 */
export function describeProfileChanges(before, after) {
  const changes = [];
  for (const { key, label, suffix = "", long } of PROFILE_FIELDS) {
    if (!(key in after)) continue;
    const from = norm(before[key]);
    const to = norm(after[key]);
    if (from === to) continue;
    changes.push({ field: label, from: long ? null : from, to: long ? null : to });
  }
  if (changes.length === 0) return null;

  const parts = changes.map((c) => {
    const field = PROFILE_FIELDS.find((f) => f.label === c.field);
    if (field.long) return `${c.field} updated`;
    const sfx = field.suffix ?? "";
    return `${c.field}: ${c.from ? c.from + sfx : "—"} → ${c.to ? c.to + sfx : "—"}`;
  });
  return { summary: parts.join(" · "), changes };
}

function byId(rows) {
  return new Map(rows.map((row) => [row.id, row.name]));
}

export async function describeProfessions(items) {
  const names = byId(await findProfessionNames(items.map((i) => i.professionId)));
  return items
    .map((i) => `${names.get(i.professionId) ?? "?"}${i.isPrimary ? " (primary)" : ""}`)
    .join(", ");
}

export async function describeServices(items) {
  if (items.length === 0) return "none";
  const names = byId(await findServiceNames(items.map((i) => i.serviceId)));
  return items
    .map((i) => `${names.get(i.serviceId) ?? "?"}${i.price != null ? ` ₹${i.price}` : ""}`)
    .join(", ");
}

export async function describeAreas(items) {
  const [cities, localities] = await Promise.all([
    findCityNames([...new Set(items.map((i) => i.cityId))]),
    findLocalityNames(items.map((i) => i.localityId).filter(Boolean)),
  ]);
  const cityNames = byId(cities);
  const localityNames = byId(localities);
  return items
    .map((i) =>
      i.localityId
        ? `${localityNames.get(i.localityId) ?? "?"}, ${cityNames.get(i.cityId) ?? "?"}`
        : `${cityNames.get(i.cityId) ?? "?"} (entire city)`
    )
    .join(" · ");
}
