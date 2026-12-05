import { CheckCircle2, Circle } from "lucide-react";

import { cn } from "@/lib/utils";

/** Everything staff need to finish for a profile, in fill-in order. */
export function getStaffChecklist(professional) {
  return [
    { key: "basic", label: "Name & mobile", done: !!professional.user?.name },
    { key: "photo", label: "Profile photo", done: !!professional.user?.avatarUrl, optional: true },
    { key: "address", label: "Address", done: !!professional.address },
    { key: "professions", label: "Professions", done: professional.professions.length > 0 },
    { key: "services", label: "Work & prices", done: professional.services.length > 0 },
    { key: "areas", label: "Service areas", done: professional.serviceAreas.length > 0 },
    { key: "gallery", label: "Photos of work", done: professional.gallery?.length > 0, optional: true },
    { key: "verification", label: "Verification call", done: professional.status !== "PENDING" },
  ];
}

export function ProfileChecklist({ professional }) {
  const items = getStaffChecklist(professional);
  const doneCount = items.filter((i) => i.done).length;
  const percent = Math.round((doneCount / items.length) * 100);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold">Profile progress</p>
        <p className="text-xs text-muted-foreground">
          {doneCount} of {items.length} done
        </p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", percent === 100 ? "bg-emerald-500" : "bg-primary")}
          style={{ width: `${percent}%` }}
        />
      </div>
      <ul className="grid gap-1.5 sm:grid-cols-2 xl:grid-cols-1">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-2 text-sm">
            {item.done ? (
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Circle className="size-4 shrink-0 text-muted-foreground/60" />
            )}
            <span className={cn(item.done ? "text-muted-foreground" : "font-medium")}>{item.label}</span>
            {!item.done && item.optional && <span className="text-xs text-muted-foreground">(optional)</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
