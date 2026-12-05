import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  CircleAlert,
  Clock3,
  ExternalLink,
  Home,
  Inbox,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react";

import { auth } from "@/auth";
import { OnboardingFlow } from "@/components/professional/OnboardingFlow";
import { ProfessionalStatusBanner } from "@/components/professional/ProfessionalStatusBanner";
import { ProfessionalMessages } from "@/components/professional/ProfessionalMessages";
import { getNotificationsForUser } from "@/services/notification/notification.service";
import { AvatarUpload } from "@/components/shared/AvatarUpload";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatLeadRow } from "@/lib/format-lead";
import { getT } from "@/lib/i18n/server";
import { getProfileSteps } from "@/lib/professional-profile-steps";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { PROFESSIONAL_STATUS_LABEL as STATUS_LABEL } from "@/lib/professional-status";
import { serializeProfessional } from "@/lib/serialize-professional";
import { cn } from "@/lib/utils";
import { findProfessionalByUserId } from "@/repositories/professional/professional.repository";
import { getProfessionalDetail } from "@/services/professional/get-professional-detail.service";
import { getOwnLeads } from "@/services/lead/get-own-leads.service";
import { getLocationPickerData, getProfessionPickerData } from "@/services/master/get-picker-data.service";
import { ROUTES } from "@/lib/routes";

const STEP_ICONS = { profile: UserRound, address: Home, professions: BriefcaseBusiness, areas: MapPin };


export default async function ProfessionalDashboardPage({ searchParams }) {
  const { setup } = await searchParams;
  const session = await auth();

  const own = await findProfessionalByUserId(session.user.id);
  if (!own) {
    redirect(ROUTES.auth.loginProfessional);
  }

  const [professional, leads, t, notifications] = await Promise.all([
    getProfessionalDetail(own.id),
    getOwnLeads(own.id, { take: 5 }),
    getT(),
    getNotificationsForUser(session.user.id),
  ]);
  // Latest unread staff messages — shown up top, not just in the bell.
  const unreadMessages = notifications.items.filter((n) => !n.isRead).slice(0, 3);

  const steps = getProfileSteps(professional);
  const isComplete = steps.every((step) => step.complete);

  // New / unfinished profiles get the guided setup instead of the dashboard:
  // one step at a time, moving on automatically. `?setup=1` keeps the flow on
  // screen through the final save so it can show the "you're done" screen.
  if (!isComplete && setup !== "1") {
    redirect(`${ROUTES.professional.overview}?setup=1`);
  }
  if (setup === "1") {
    const [professions, locationData] = await Promise.all([getProfessionPickerData(), getLocationPickerData()]);
    return (
      <OnboardingFlow
        professional={serializeProfessional(professional)}
        professions={professions}
        locationData={locationData}
        messages={unreadMessages}
      />
    );
  }

  const recentLeads = leads.map(formatLeadRow);
  const doneCount = steps.filter((step) => step.complete).length;
  const allDone = doneCount === steps.length;
  const publicSlug = buildProfessionalSlug({ name: professional.user?.name, professionalCode: professional.professionalCode });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <ProfessionalStatusBanner
        status={professional.status}
        remarks={professional.verificationRemarks}
        steps={steps}
      />

      <ProfessionalMessages messages={unreadMessages} />

      {/* Welcome */}
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <AvatarUpload
            userId={professional.userId}
            revalidatePath={ROUTES.professional.overview}
            name={professional.user?.name}
            avatarUrl={professional.user?.avatarUrl}
            size="size-16"
          />
          <div className="space-y-1">
            <h1 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
              {t("overview.welcome", { name: professional.user?.name || t("area.professional") })}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{professional.professionalCode}</span>
              <StatusBadge
                status={STATUS_LABEL[professional.status] ?? professional.status}
                label={t(`status.${professional.status}`)}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {professional.status === "ACTIVE" && (
            <Button variant="outline" asChild>
              <a href={ROUTES.marketplace.professionalProfile(publicSlug)} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-4" />
                {t("overview.viewPublic")}
              </a>
            </Button>
          )}
          <Button asChild>
            <Link href={ROUTES.professional.profile}>
              <UserRound className="size-4" />
              {t("nav.profile")}
            </Link>
          </Button>
        </div>
      </div>

      {/* Profile checklist */}
      <div className="rounded-2xl border bg-card p-5 shadow-xs">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-heading text-lg font-semibold">
              {allDone ? t("overview.allDone") : t("overview.completeTitle")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {allDone ? t("overview.allDoneDesc") : t("overview.completeDesc")}
            </p>
          </div>
          <span className="text-sm font-semibold text-foreground">
            {t("overview.stepsDone", { done: doneCount, total: steps.length })}
          </span>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(doneCount / steps.length) * 100}%` }}
          />
        </div>

        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {steps.map((step) => {
            const Icon = STEP_ICONS[step.key];
            return (
              <li key={step.key} className="min-w-0">
                <Link
                  href={`${ROUTES.professional.profile}?edit=${step.key}`}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl border p-3.5 transition-colors hover:border-foreground/20 hover:bg-muted/60",
                    !step.complete && "border-dashed"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-lg",
                      step.complete
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-muted text-foreground"
                    )}
                  >
                    {step.complete ? <Check className="size-5" /> : <Icon className="size-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{t(`step.${step.key}`)}</span>
                    <span className="block truncate text-xs text-muted-foreground">{t(`step.${step.key}.desc`)}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-foreground">
                    {step.complete ? t("common.edit") : t("overview.addNow")}
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Recent leads */}
      <div className="rounded-2xl border bg-card p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">{t("overview.recentLeads")}</h2>
          <Button variant="link" size="sm" asChild className="h-auto p-0">
            <Link href={ROUTES.professional.leads}>
              {t("overview.viewAll")}
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>

        {recentLeads.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-muted/50 py-10 text-center text-muted-foreground">
            <Inbox className="size-8" />
            <p className="max-w-sm text-sm">{t("overview.noLeads")}</p>
          </div>
        ) : (
          <div className="divide-y">
            {recentLeads.map((row) => (
              <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{row.customerName}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Phone className="size-3" />
                    {row.customerPhone ? (
                      <a href={`tel:${row.customerPhone}`} className="hover:underline">
                        {row.customerPhone}
                      </a>
                    ) : (
                      "-"
                    )}{" "}
                    · {row.service}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">{row.createdAt}</span>
                  <StatusBadge status={row.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
