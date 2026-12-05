"use client";

import { useMemo, useState } from "react";
import { CheckIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { AddressForm } from "./AddressForm";
import { ProfessionsServicesForm } from "./ProfessionsServicesForm";
import { ServiceAreasForm } from "./ServiceAreasForm";
import { VerificationPanel } from "./VerificationPanel";

function buildSteps(professional) {
  return [
    { key: "address", label: "Address", complete: !!professional.address },
    {
      key: "professions",
      label: "Professions & Services",
      complete: professional.professions.length > 0,
    },
    {
      key: "service-areas",
      label: "Service Areas",
      complete: professional.serviceAreas.length > 0,
    },
    { key: "verification", label: "Verification", complete: professional.status !== "PENDING" },
  ];
}

export function ProfessionalStepsForm({ professional, professions, locationData }) {
  const steps = useMemo(() => buildSteps(professional), [professional]);

  // How far the staff member has unlocked so far this session: every
  // already-complete step, plus the first incomplete one so there's always
  // somewhere to go next.
  const initialUnlocked = useMemo(() => {
    const firstIncomplete = steps.findIndex((step) => !step.complete);
    return firstIncomplete === -1 ? steps.length - 1 : firstIncomplete;
  }, [steps]);

  const [current, setCurrent] = useState(initialUnlocked);
  const [unlockedUpTo, setUnlockedUpTo] = useState(initialUnlocked);

  function goToStep(index) {
    if (index <= unlockedUpTo) setCurrent(index);
  }

  function advance() {
    const next = Math.min(current + 1, steps.length - 1);
    setUnlockedUpTo((prev) => Math.max(prev, next));
    setCurrent(next);
  }

  const step = steps[current];

  return (
    <div className="space-y-6">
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
                    ? "bg-muted text-foreground"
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
                        ? "bg-muted text-foreground"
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

        {step.key === "address" && (
          <AddressForm
            professionalId={professional.id}
            address={professional.address}
            locationData={locationData}
            onSuccess={advance}
          />
        )}

        {step.key === "professions" && (
          <ProfessionsServicesForm
            professionalId={professional.id}
            professions={professions}
            existingProfessions={professional.professions}
            existingServices={professional.services}
            onSuccess={advance}
          />
        )}

        {step.key === "service-areas" && (
          <ServiceAreasForm
            professionalId={professional.id}
            existingAreas={professional.serviceAreas}
            locationData={locationData}
            onSuccess={advance}
          />
        )}

        {step.key === "verification" && <VerificationPanel professional={professional} />}
      </div>
    </div>
  );
}
