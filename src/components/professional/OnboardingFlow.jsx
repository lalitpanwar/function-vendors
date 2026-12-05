"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, BriefcaseBusiness, Check, Home, Lightbulb, MapPin, PartyPopper, UserRound } from "lucide-react";

import { updateOwnProfessionalAddressAction } from "@/actions/professional/update-own-professional-address.action";
import { updateOwnProfessionalProfessionsAction } from "@/actions/professional/update-own-professional-professions.action";
import { updateOwnProfessionalServiceAreasAction } from "@/actions/professional/update-own-professional-service-areas.action";
import { updateOwnProfessionalServicesAction } from "@/actions/professional/update-own-professional-services.action";
import { useT } from "@/components/i18n/LanguageProvider";
import { AddressForm } from "@/components/professionals/AddressForm";
import { ProfessionsServicesForm } from "@/components/professionals/ProfessionsServicesForm";
import { ServiceAreasForm } from "@/components/professionals/ServiceAreasForm";
import { Button } from "@/components/ui/button";
import { getProfileSteps } from "@/lib/professional-profile-steps";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { OwnProfileForm } from "./OwnProfileForm";
import { ProfessionalStatusBanner } from "./ProfessionalStatusBanner";
import { ProfessionalMessages } from "./ProfessionalMessages";

const STEP_ICONS = { profile: UserRound, address: Home, professions: BriefcaseBusiness, areas: MapPin };

/**
 * OnboardingFlow
 *
 * Guided first-time setup for a professional: one step on screen at a time
 * (name & photo → address → work & prices → service areas), each saved step
 * moves straight on to the next unfinished one, ending on a "you're done"
 * screen. Lives on the Overview at `?setup=1` (the page redirects there
 * while the profile is incomplete).
 *
 * After a save we router.refresh() and only advance once the refreshed data
 * shows that step as complete — so saving an empty form keeps you on it.
 */
export function OnboardingFlow({ professional, professions, locationData, messages = [] }) {
  const t = useT();
  const router = useRouter();
  const steps = getProfileSteps(professional);
  const firstIncomplete = steps.findIndex((s) => !s.complete);

  const [current, setCurrent] = useState(firstIncomplete === -1 ? steps.length : firstIncomplete);
  const [advanceFrom, setAdvanceFrom] = useState(null);

  // Advance once fresh server data confirms the just-saved step is complete
  // (adjusting state from props during render, guarded so it runs once).
  if (advanceFrom !== null && steps[advanceFrom]?.complete) {
    const next = steps.findIndex((s, i) => i > advanceFrom && !s.complete);
    const anyLeft = steps.findIndex((s) => !s.complete);
    setAdvanceFrom(null);
    setCurrent(next !== -1 ? next : anyLeft !== -1 ? anyLeft : steps.length);
  }

  function handleSaved() {
    setAdvanceFrom(current);
    router.refresh();
  }

  const isDone = current >= steps.length;
  const doneCount = steps.filter((s) => s.complete).length;
  const step = steps[current];
  const isLastOpen = !isDone && steps.filter((s, i) => i !== current && !s.complete).length === 0;
  const submitLabel = isLastOpen ? t("setup.saveFinish") : t("setup.saveNext");

  if (isDone) {
    return (
      <div className="mx-auto max-w-xl space-y-5">
      <ProfessionalStatusBanner status={professional.status} remarks={professional.verificationRemarks} steps={steps} />
      <div className="rounded-3xl border bg-card p-8 text-center shadow-xs sm:p-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <PartyPopper className="size-8" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-semibold tracking-tight">{t("setup.doneTitle")}</h1>
        <p className="mt-2 text-muted-foreground">{t("setup.doneDesc")}</p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Button asChild size="lg">
            <Link href={ROUTES.professional.overview}>{t("setup.doneCta")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={ROUTES.professional.profile}>{t("setup.doneView")}</Link>
          </Button>
        </div>
      </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <ProfessionalStatusBanner status={professional.status} remarks={professional.verificationRemarks} steps={steps} />
      <ProfessionalMessages messages={messages} />

      {/* Heading + progress */}
      <div className="space-y-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">{t("setup.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("setup.subtitle")}</p>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">{t("setup.stepOf", { current: current + 1, total: steps.length })}</span>
          <span className="text-muted-foreground">{t("overview.stepsDone", { done: doneCount, total: steps.length })}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${(doneCount / steps.length) * 100}%` }}
          />
        </div>

        {/* Step pills — tap a finished step to go back to it */}
        <ol className="grid grid-cols-4 gap-2">
          {steps.map((s, i) => {
            const Icon = STEP_ICONS[s.key];
            const active = i === current;
            const reachable = s.complete || i === current;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => {
                    setAdvanceFrom(null);
                    setCurrent(i);
                  }}
                  className={cn(
                    "flex w-full flex-col items-center gap-1 rounded-xl border p-2 text-center text-[11px] leading-tight font-medium transition-colors sm:flex-row sm:gap-2 sm:text-left sm:text-xs",
                    active && "border-primary bg-primary/5",
                    !active && s.complete && "hover:bg-muted",
                    !reachable && "cursor-not-allowed opacity-50"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full",
                      s.complete
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : active
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                    )}
                  >
                    {s.complete ? <Check className="size-4" /> : <Icon className="size-3.5" />}
                  </span>
                  <span className="line-clamp-2">{t(`step.${s.key}`)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Current step */}
      <section className="space-y-5 rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
        <div className="space-y-1">
          <h2 className="font-heading text-lg font-semibold">{t(`step.${step.key}`)}</h2>
          <p className="text-sm text-muted-foreground">{t(`step.${step.key}.desc`)}</p>
        </div>

        <p className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 text-sm">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
          {t(`setup.tip.${step.key}`)}
        </p>

        {/* key={step.key} remounts the form per step so it starts fresh */}
        <div key={step.key}>
          {step.key === "profile" && (
            <OwnProfileForm professional={professional} onSuccess={handleSaved} submitLabel={submitLabel} />
          )}
          {step.key === "address" && (
            <AddressForm
              professionalId={professional.id}
              address={professional.address}
              locationData={locationData}
              onSuccess={handleSaved}
              submitLabel={submitLabel}
              action={updateOwnProfessionalAddressAction}
            />
          )}
          {step.key === "professions" && (
            <ProfessionsServicesForm
              professionalId={professional.id}
              professions={professions}
              existingProfessions={professional.professions}
              existingServices={professional.services}
              onSuccess={handleSaved}
              submitLabel={submitLabel}
              professionsAction={updateOwnProfessionalProfessionsAction}
              servicesAction={updateOwnProfessionalServicesAction}
            />
          )}
          {step.key === "areas" && (
            <ServiceAreasForm
              professionalId={professional.id}
              existingAreas={professional.serviceAreas}
              locationData={locationData}
              onSuccess={handleSaved}
              submitLabel={submitLabel}
              action={updateOwnProfessionalServiceAreasAction}
            />
          )}
        </div>

        {current > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setAdvanceFrom(null);
              setCurrent(current - 1);
            }}
          >
            <ArrowLeft className="size-4" />
            {t("setup.back")}
          </Button>
        )}
      </section>
    </div>
  );
}
