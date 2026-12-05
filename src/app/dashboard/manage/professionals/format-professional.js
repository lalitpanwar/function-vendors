import { PROFESSIONAL_STATUS_LABEL } from "@/lib/professional-status";
import { formatServiceArea } from "@/lib/format-service-area";
import { getProfileSteps } from "@/lib/professional-profile-steps";
import { NEW_IN_DASHBOARD_DAYS, isNewSince } from "@/lib/is-new";

const STEP_LABELS = { profile: "Name", address: "Address", professions: "Work & prices", areas: "Service areas" };

/** Flattens a Prisma Professional (with its `user`/`createdByEmployee`/`assignedEmployee`/`professions`/`serviceAreas` relations) into a table-friendly row. */
export function formatProfessionalRow(professional) {
  const primaryProfession =
    professional.professions.find((p) => p.isPrimary)?.profession.name ??
    professional.professions[0]?.profession.name ??
    "-";

  const area = formatServiceArea(professional.serviceAreas);

  // A PENDING profile with unfilled sections isn't ready for a verification
  // call yet — shown as "Incomplete" (statusCode stays PENDING for actions).
  const missing = getProfileSteps(professional)
    .filter((step) => !step.complete)
    .map((step) => STEP_LABELS[step.key]);
  const isIncomplete = professional.status === "PENDING" && missing.length > 0;
  const areaCities = [...new Set((professional.serviceAreas ?? []).map((a) => a.city?.name).filter(Boolean))];

  return {
    id: professional.id,
    userId: professional.userId,
    name: professional.user?.name || "Unnamed",
    avatarUrl: professional.user?.avatarUrl || null,
    phone: professional.user?.phone,
    email: professional.user?.email || "-",
    professionalCode: professional.professionalCode,
    experience: professional.experience ?? null,
    profession: primaryProfession,
    area,
    areaCities,
    status: isIncomplete ? "Incomplete" : (PROFESSIONAL_STATUS_LABEL[professional.status] ?? professional.status),
    statusCode: professional.status,
    isIncomplete,
    missing: isIncomplete ? missing : [],
    createdBy: professional.createdByEmployee?.user?.name || "-",
    assignedTo: professional.assignedEmployee?.user?.name || "Unassigned",
    createdAt: new Date(professional.createdAt).toLocaleDateString("en-IN", {
      year: "2-digit",
      month: "short",
      day: "numeric",
    }),
    createdAtRaw: professional.createdAt,
    // Added in the last 7 days → "New" badge in the list/cards.
    isNew: isNewSince(professional.createdAt, NEW_IN_DASHBOARD_DAYS),
  };
}
