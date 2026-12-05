import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * StatCard
 *
 * Dashboard KPI tile, e.g. "Total Users: 128" — label + big value on the
 * left, tinted icon chip on the right.
 *
 * @param {import("lucide-react").LucideIcon} [icon]
 * @param {string} label
 * @param {string|number} value
 * @param {string} [hint] - Small supporting line under the value.
 * @param {string} [className]
 */
export function StatCard({ icon: Icon, label, value, hint, className }) {
  return (
    <Card className={cn("flex-row items-start justify-between gap-4 p-5", className)}>
      <div className="min-w-0 space-y-1.5">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="font-heading text-3xl font-semibold tracking-tight">{value}</p>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {Icon ? (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Icon className="size-5" />
        </span>
      ) : null}
    </Card>
  );
}
