"use client";

import { BadgeCheck, Ban, CircleAlert, Clock3, ListTodo } from "lucide-react";

import { useT } from "@/components/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

const STYLES = {
  // Not a DB status — shown while the profile itself isn't filled in yet, so
  // a brand-new professional sees "finish your profile", not "under review".
  INCOMPLETE: {
    icon: ListTodo,
    card: "border-sky-400/60 bg-sky-50 dark:border-sky-500/40 dark:bg-sky-500/10",
    chip: "bg-sky-600 text-white",
    iconWrap: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  },
  PENDING: {
    icon: Clock3,
    card: "border-amber-400/60 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10",
    chip: "bg-amber-400 text-amber-950",
    iconWrap: "bg-amber-400/20 text-amber-700 dark:text-amber-300",
  },
  ACTIVE: {
    icon: BadgeCheck,
    card: "border-emerald-400/60 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10",
    chip: "bg-emerald-600 text-white",
    iconWrap: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  REJECTED: {
    icon: CircleAlert,
    card: "border-red-400/60 bg-red-50 dark:border-red-500/40 dark:bg-red-500/10",
    chip: "bg-red-600 text-white",
    iconWrap: "bg-red-500/15 text-red-700 dark:text-red-300",
  },
  SUSPENDED: {
    icon: Ban,
    card: "border-red-400/60 bg-red-50 dark:border-red-500/40 dark:bg-red-500/10",
    chip: "bg-red-600 text-white",
    iconWrap: "bg-red-500/15 text-red-700 dark:text-red-300",
  },
  BLOCKED: {
    icon: Ban,
    card: "border-red-400/60 bg-red-50 dark:border-red-500/40 dark:bg-red-500/10",
    chip: "bg-red-600 text-white",
    iconWrap: "bg-red-500/15 text-red-700 dark:text-red-300",
  },
};

/**
 * The professional's own status, shown first and loud on their dashboard
 * and setup flow — what it is (pending / live / rejected / on hold) and what
 * it means for them, plus the rejection reason when there is one.
 *
 * Pass `steps` (from getProfileSteps): while any step is unfinished and the
 * profile is still PENDING, it shows "Profile incomplete — N steps left"
 * instead of "Pending verification", since there's nothing to verify yet.
 */
export function ProfessionalStatusBanner({ status, remarks, steps, className }) {
  const t = useT();
  const left = steps ? steps.filter((step) => !step.complete).length : 0;
  const shown = status === "PENDING" && left > 0 ? "INCOMPLETE" : status;
  const style = STYLES[shown] ?? STYLES.PENDING;
  const Icon = style.icon;

  return (
    <div className={cn("flex items-start gap-4 rounded-2xl border-2 p-4 sm:p-5", style.card, className)} role="status">
      <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", style.iconWrap)}>
        <Icon className="size-6" />
      </span>
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-foreground/80">{t("status.heading")}</span>
          <span className={cn("rounded-full px-3 py-0.5 text-sm font-bold", style.chip)}>{t(`status.${shown}`)}</span>
        </div>
        <p className="text-sm leading-relaxed text-foreground">
          {t(`overview.notice.${shown}`, { left, total: steps?.length ?? 0 })}
        </p>
        {status === "REJECTED" && remarks && (
          <p className="text-sm font-semibold text-red-700 dark:text-red-300">
            {t("overview.rejectReason", { reason: remarks })}
          </p>
        )}
      </div>
    </div>
  );
}
