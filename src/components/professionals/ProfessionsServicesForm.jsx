"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

import { updateProfessionalProfessionsAction } from "@/actions/professional/update-professional-professions.action";
import { updateProfessionalServicesAction } from "@/actions/professional/update-professional-services.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/components/i18n/LanguageProvider";

function buildInitialEntries(professions, existingProfessions, existingServices) {
  const map = new Map();

  for (const p of existingProfessions) {
    const profession = professions.find((pr) => pr.id === p.professionId);
    map.set(p.professionId, {
      professionId: p.professionId,
      professionName: profession?.name ?? p.profession?.name ?? "Unknown",
      services: [],
    });
  }

  for (const s of existingServices) {
    const profession = professions.find((pr) => pr.professionServices.some((ps) => ps.id === s.serviceId));
    if (!profession) continue;

    if (!map.has(profession.id)) {
      map.set(profession.id, { professionId: profession.id, professionName: profession.name, services: [] });
    }
    const service = profession.professionServices.find((ps) => ps.id === s.serviceId);
    map.get(profession.id).services.push({
      serviceId: s.serviceId,
      name: service?.name ?? s.service?.name ?? "Service",
      price: s.price ?? "",
    });
  }

  return [...map.values()];
}

export function ProfessionsServicesForm({
  professionalId,
  professions,
  existingProfessions,
  existingServices,
  onSuccess,
  submitLabel,
  professionsAction = updateProfessionalProfessionsAction,
  servicesAction = updateProfessionalServicesAction,
}) {
  const [isPending, startTransition] = useTransition();
  const t = useT();
  const [entries, setEntries] = useState(() => buildInitialEntries(professions, existingProfessions, existingServices));

  const [draftProfessionId, setDraftProfessionId] = useState("");
  const [draftServiceId, setDraftServiceId] = useState("");
  const [draftPrice, setDraftPrice] = useState("");

  const draftProfession = professions.find((p) => p.id === draftProfessionId);
  const alreadyAddedServiceIds = useMemo(() => {
    const entry = entries.find((e) => e.professionId === draftProfessionId);
    return new Set(entry?.services.map((s) => s.serviceId) ?? []);
  }, [entries, draftProfessionId]);

  const availableServices = (draftProfession?.professionServices ?? []).filter(
    (s) => !alreadyAddedServiceIds.has(s.id),
  );

  function mergeDraftIntoEntries(prevEntries, professionId, profession, serviceId, price) {
    const next = prevEntries.map((e) => ({ ...e, services: [...e.services] }));
    let entry = next.find((e) => e.professionId === professionId);
    if (!entry) {
      entry = { professionId, professionName: profession.name, services: [] };
      next.push(entry);
    }
    if (serviceId) {
      const service = profession.professionServices.find((s) => s.id === serviceId);
      if (service && !entry.services.some((s) => s.serviceId === serviceId)) {
        entry.services.push({ serviceId, name: service.name, price });
      }
    }
    return next;
  }

  function addEntry() {
    if (!draftProfessionId || !draftProfession) return;

    setEntries((prev) => mergeDraftIntoEntries(prev, draftProfessionId, draftProfession, draftServiceId, draftPrice));
    setDraftServiceId("");
    setDraftPrice("");
  }

  function removeProfession(professionId) {
    setEntries((prev) => prev.filter((e) => e.professionId !== professionId));
  }

  function removeService(professionId, serviceId) {
    setEntries((prev) =>
      prev.map((e) =>
        e.professionId === professionId ? { ...e, services: e.services.filter((s) => s.serviceId !== serviceId) } : e,
      ),
    );
  }

  function handleSave() {
    // If a profession (and optionally a service) is picked but "Add" was
    // never clicked, include it anyway — otherwise the selection silently
    // vanishes even though Save reports success.
    const entriesToSave =
      draftProfessionId && draftProfession
        ? mergeDraftIntoEntries(entries, draftProfessionId, draftProfession, draftServiceId, draftPrice)
        : entries;

    const professionsPayload = entriesToSave.map((e, index) => ({
      professionId: e.professionId,
      isPrimary: index === 0,
    }));

    const servicesPayload = entriesToSave.flatMap((e) =>
      e.services.map((s) => ({ serviceId: s.serviceId, price: s.price ? Number(s.price) : null })),
    );

    startTransition(async () => {
      const professionsResult = await professionsAction(professionalId, professionsPayload);
      if (!professionsResult.success) {
        toast.error(professionsResult.message);
        return;
      }

      const servicesResult = await servicesAction(professionalId, servicesPayload);
      if (!servicesResult.success) {
        toast.error(servicesResult.message);
        return;
      }

      setEntries(entriesToSave);
      setDraftServiceId("");
      setDraftPrice("");
      toast.success(t("form.professionsSaved"));
      setTimeout(() => onSuccess?.(), 400);
    });
  }

  return (
    <div className="space-y-4">
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("form.noProfessions")}</p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div key={entry.professionId} className="space-y-2 rounded-lg border p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{entry.professionName}</p>
                <button
                  type="button"
                  onClick={() => removeProfession(entry.professionId)}
                  className="rounded-full p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <X className="size-3.5" />
                  <span className="sr-only">{t("form.remove", { name: entry.professionName })}</span>
                </button>
              </div>

              {entry.services.length === 0 ? (
                <p className="text-xs text-muted-foreground">{t("form.noServicesYet")}</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {entry.services.map((service) => (
                    <Badge key={service.serviceId} variant="outline" className="gap-1.5 py-1 pl-2 pr-1 font-normal">
                      {service.name}
                      {service.price ? <span className="text-muted-foreground">₹{service.price}</span> : null}
                      <button
                        type="button"
                        onClick={() => removeService(entry.professionId, service.serviceId)}
                        className="rounded-full p-0.5 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <X className="size-3" />
                        <span className="sr-only">{t("form.remove", { name: service.name })}</span>
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3 rounded-lg border border-dashed p-3">
        <p className="text-xs text-muted-foreground">{t("form.professionsHint")}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1.5">
            <Label>{t("form.profession")}</Label>
            <Select
              value={draftProfessionId}
              onValueChange={(value) => {
                setDraftProfessionId(value);
                setDraftServiceId("");
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("form.selectProfession")} />
              </SelectTrigger>
              <SelectContent>
                {professions.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 space-y-1.5">
            <Label>{t("form.service")}</Label>
            <Select
              value={draftServiceId}
              onValueChange={(value) => {
                setDraftServiceId(value);
                const service = availableServices.find((s) => s.id === value);
                setDraftPrice(service?.price ? String(service.price) : "");
              }}
              disabled={!draftProfessionId}
            >
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={availableServices.length === 0 ? t("form.noServicesLeft") : t("form.selectService")}
                />
              </SelectTrigger>
              <SelectContent>
                {availableServices.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {draftServiceId && (
            <div className="space-y-1.5 sm:w-28">
              <Label>{t("form.price")}</Label>
              <Input
                type="number"
                min="0"
                max="999999.99"
                step="0.01"
                placeholder="₹"
                value={draftPrice}
                onChange={(e) => setDraftPrice(e.target.value)}
              />
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={addEntry}
            disabled={!draftProfessionId}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            {t("common.add")}
          </Button>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isPending} className="w-full sm:w-auto">
          {isPending ? t("common.saving") : (submitLabel ?? t("form.saveProfessions"))}
        </Button>
      </div>
    </div>
  );
}
