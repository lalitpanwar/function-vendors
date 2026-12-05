"use client";

import { useMemo, useState } from "react";
import { CheckIcon } from "lucide-react";

import { updateOwnProfessionalAddressAction } from "@/actions/professional/update-own-professional-address.action";
import { updateOwnProfessionalProfessionsAction } from "@/actions/professional/update-own-professional-professions.action";
import { updateOwnProfessionalServiceAreasAction } from "@/actions/professional/update-own-professional-service-areas.action";
import { updateOwnProfessionalServicesAction } from "@/actions/professional/update-own-professional-services.action";
import { AddressForm } from "@/components/professionals/AddressForm";
import { ProfessionsServicesForm } from "@/components/professionals/ProfessionsServicesForm";
import { PublicProfilePreview } from "@/components/professionals/PublicProfilePreview";
import { ServiceAreasForm } from "@/components/professionals/ServiceAreasForm";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PROFESSIONAL_STATUS_LABEL as STATUS_LABEL } from "@/lib/professional-status";
import { cn } from "@/lib/utils";
import { OwnProfileForm } from "./OwnProfileForm";

function statusMessage(professional) {
  if (professional.status === "ACTIVE") return "You're live! Customers can find and book you.";
  if (professional.status === "REJECTED") return "Your profile was rejected. Check the remark below and update your details.";
  if (professional.status === "SUSPENDED") return "Your profile is currently suspended.";
  if (professional.status === "BLOCKED") return "Your profile is currently blocked.";

  // PENDING
  return "Your profile is pending. Our team will verify your details over a video or audio call before approving you — fill in your details below in the meantime.";
}

function buildSteps(professional) {
  return [
    { key: "profile", label: "Profile", complete: !!professional.user?.name },
    { key: "address", label: "Address", complete: !!professional.address },
    { key: "professions", label: "Professions & Services", complete: professional.professions.length > 0 },
    { key: "service-areas", label: "Service Areas", complete: professional.serviceAreas.length > 0 },
  ];
}

export function OnboardingWizard({ professional, professions, locationData }) {
  const steps = useMemo(() => buildSteps(professional), [professional]);

  // How far this professional has unlocked so far this session: every
  // already-complete step, plus the first incomplete one so there's always
  // somewhere to go next.
  const initialUnlocked = useMemo(() => {
    const firstIncomplete = steps.findIndex((step) => !step.complete);
    return firstIncomplete === -1 ? steps.length - 1 : firstIncomplete;
  }, [steps]);

  const [current, setCurrent] = useState(initialUnlocked);
  const [unlockedUpTo, setUnlockedUpTo] = useState(initialUnlocked);

  function goToStep(index) {
    if (index > unlockedUpTo) return;
    setCurrent(index);
  }

  function advance() {
    const next = Math.min(current + 1, steps.length - 1);
    setUnlockedUpTo((prev) => Math.max(prev, next));
    setCurrent(next);
  }

  const step = steps[current];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6 rounded-xl border bg-card p-5 shadow-sm">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={STATUS_LABEL[professional.status] ?? professional.status} />
            <p className="text-sm text-muted-foreground">{statusMessage(professional)}</p>
          </div>
          {professional.status === "REJECTED" && professional.verificationRemarks && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {professional.verificationRemarks}
            </div>
          )}
        </div>

        <ol className="flex items-center">
          {steps.map((s, index) => {
            const reached = index <= unlockedUpTo;
            const isCurrent = index === current;
            return (
              <li key={s.key} className={cn("flex items-center", index < steps.length - 1 && "flex-1")}>
                <button
                  type="button"
                  disabled={!reached}
                  onClick={() => goToStep(index)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed",
                    isCurrent
                      ? "bg-primary/10 text-primary"
                      : reached
                        ? "text-foreground hover:bg-muted"
                        : "text-muted-foreground/50"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                      s.complete
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : isCurrent
                          ? "bg-primary/15 text-primary"
                          : "bg-muted-foreground/15 text-muted-foreground"
                    )}
                  >
                    {s.complete ? <CheckIcon className="size-3" /> : index + 1}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>

                {index < steps.length - 1 && (
                  <div className={cn("mx-2 h-px flex-1", index < unlockedUpTo ? "bg-emerald-500/40" : "bg-border")} />
                )}
              </li>
            );
          })}
        </ol>

        <div>
          <h3 className="mb-4 text-base font-semibold sm:hidden">
            Step {current + 1}: {step.label}
          </h3>

          {step.key === "profile" && <OwnProfileForm professional={professional} onSuccess={advance} />}

          {step.key === "address" && (
            <AddressForm
              professionalId={professional.id}
              address={professional.address}
              locationData={locationData}
              onSuccess={advance}
              action={updateOwnProfessionalAddressAction}
            />
          )}

          {step.key === "professions" && (
            <ProfessionsServicesForm
              professionalId={professional.id}
              professions={professions}
              existingProfessions={professional.professions}
              existingServices={professional.services}
              onSuccess={advance}
              professionsAction={updateOwnProfessionalProfessionsAction}
              servicesAction={updateOwnProfessionalServicesAction}
            />
          )}

          {step.key === "service-areas" && (
            <ServiceAreasForm
              professionalId={professional.id}
              existingAreas={professional.serviceAreas}
              locationData={locationData}
              onSuccess={advance}
              action={updateOwnProfessionalServiceAreasAction}
            />
          )}
        </div>
      </div>

      <div className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <p className="mb-4 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
            How customers will see you
          </p>
          <PublicProfilePreview professional={professional} />
        </div>
      </div>
    </div>
  );
}
