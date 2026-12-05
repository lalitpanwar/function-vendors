import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  // Professionals / verification workflow (ProfessionalStatus)
  Active: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-transparent",
  Pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-transparent",
  // Professional hasn't finished filling in their profile yet (not a DB status)
  Incomplete: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-transparent",
  Rejected: "bg-red-500/10 text-red-600 dark:text-red-400 border-transparent",
  Suspended: "bg-red-500/10 text-red-600 dark:text-red-400 border-transparent",
  Blocked: "bg-rose-600/10 text-rose-700 dark:text-rose-400 border-transparent",
  // Staff / user accounts (EmployeeStatus)
  Invited: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-transparent",
  Inactive: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-transparent",
  "On Leave": "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-transparent",
  Terminated: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-transparent",
  // Leads (LeadStatus)
  Created: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-transparent",
  Contacted: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-transparent",
  Converted: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-transparent",
  Cancelled: "bg-red-500/10 text-red-600 dark:text-red-400 border-transparent",
  Expired: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-transparent",
};

/**
 * @param {string} status - English display label; picks the color (see STATUS_STYLES)
 * @param {string} [label] - text to show instead, e.g. a translated label — color still follows `status`
 */
export function StatusBadge({ status, label, className }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", STATUS_STYLES[status], className)}
    >
      {label ?? status}
    </Badge>
  );
}
