import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** "John Doe" -> "JD", "Unnamed" -> "U" */
export function getInitials(name) {
  if (!name) return "?";

  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";

  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

/** "SUPER_ADMIN" -> "Super Admin" — matches every seeded Role.displayName exactly, no DB round-trip needed. */
export function formatRoleLabel(code) {
  if (!code) return "";
  return code
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Every role code on a session -> "Super Admin, Executive" (dedupes, formats each). */
export function formatRoleLabels(roles = []) {
  return [...new Set(roles)].map(formatRoleLabel).join(", ");
}
