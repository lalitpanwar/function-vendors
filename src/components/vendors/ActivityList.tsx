import Link from "next/link";
import type { VendorActivityAction } from "@prisma/client";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { ActivityChange } from "@/repositories/vendor/activity.repository";

export type ActivityItem = {
  id: string;
  vendorId: string | null;
  vendorName: string;
  actorName: string;
  action: VendorActivityAction;
  summary: string;
  changes: ActivityChange[];
  createdAt: Date;
};

const ACTION_STYLE: Record<VendorActivityAction, { label: string; className: string }> = {
  CREATED: { label: "Added", className: "bg-blue-500/10 text-blue-700 dark:text-blue-400" },
  UPDATED: { label: "Edited", className: "bg-slate-500/10 text-slate-700 dark:text-slate-300" },
  APPROVED: { label: "Approved", className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" },
  REJECTED: { label: "Rejected", className: "bg-red-500/10 text-red-700 dark:text-red-400" },
  VERIFIED: { label: "Verified", className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" },
  UNVERIFIED: { label: "Unverified", className: "bg-amber-500/15 text-amber-700 dark:text-amber-400" },
};

const date = (value: Date) => value.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const time = (value: Date) => value.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });

/** Change log: newest first, grouped by day. Who did what to which vendor, with old -> new values. */
export function ActivityList({ items, showVendor = true }: { items: ActivityItem[]; showVendor?: boolean }) {
  const days = new Map<string, ActivityItem[]>();
  for (const item of items) {
    const key = date(item.createdAt);
    days.set(key, [...(days.get(key) ?? []), item]);
  }

  return (
    <div className="space-y-6">
      {[...days].map(([day, entries]) => (
        <section key={day} className="space-y-3">
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{day}</h3>
          <ul className="space-y-3 border-l pl-5">
            {entries.map((item) => {
              const style = ACTION_STYLE[item.action];
              return (
                <li key={item.id} className="relative">
                  <span className="absolute top-2 -left-[1.6rem] size-2.5 rounded-full border-2 border-card bg-primary" />
                  <div className="rounded-lg border bg-card p-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      <Badge variant="outline" className={cn("border-transparent", style.className)}>
                        {style.label}
                      </Badge>
                      {showVendor && (
                        <>
                          {item.vendorId ? (
                            <Link href={ROUTES.manage.vendorDetail(item.vendorId)} className="font-medium hover:underline">
                              {item.vendorName}
                            </Link>
                          ) : (
                            <span className="font-medium">{item.vendorName}</span>
                          )}
                          <span className="text-muted-foreground">·</span>
                        </>
                      )}
                      <span className="text-muted-foreground">
                        by <span className="font-medium text-foreground">{item.actorName}</span> at {time(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{item.summary}</p>
                    {item.changes.length > 0 && (
                      <ul className="mt-2 space-y-1 border-t pt-2 text-sm">
                        {item.changes.map((change, index) => (
                          <li key={index} className="flex flex-wrap items-baseline gap-x-2">
                            <span className="min-w-28 font-medium">{change.field}</span>
                            <span className="text-muted-foreground line-through decoration-muted-foreground/40">{change.from}</span>
                            <ArrowRight className="size-3 self-center text-muted-foreground" />
                            <span>{change.to}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
