"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

import { updateProfessionalServiceAreasAction } from "@/actions/professional/update-professional-service-areas.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useT } from "@/components/i18n/LanguageProvider";
import { LocationPicker } from "./LocationPicker";

export function ServiceAreasForm({
  professionalId,
  existingAreas,
  locationData,
  onSuccess,
  submitLabel,
  action = updateProfessionalServiceAreasAction,
}) {
  const [isPending, startTransition] = useTransition();
  const t = useT();
  const [areas, setAreas] = useState(() =>
    existingAreas.map((area) => ({
      stateId: area.stateId,
      cityId: area.cityId,
      localityId: area.localityId ?? "",
      coversEntireCity: area.coversEntireCity,
      stateName: area.state.name,
      cityName: area.city.name,
      localityName: area.locality?.name ?? null,
    })),
  );
  const [draft, setDraft] = useState({ stateId: "", cityId: "", localityId: "", coversEntireCity: false });

  function isDuplicate(list, stateId, cityId, localityId) {
    return list.some(
      (area) => area.stateId === stateId && area.cityId === cityId && (area.localityId || "") === (localityId || ""),
    );
  }

  function draftToArea(draftValue) {
    const localityId = draftValue.coversEntireCity ? "" : draftValue.localityId;
    const state = locationData.states.find((s) => s.id === draftValue.stateId);
    const city = locationData.cities.find((c) => c.id === draftValue.cityId);
    const locality = locationData.localities.find((l) => l.id === localityId);

    return {
      stateId: draftValue.stateId,
      cityId: draftValue.cityId,
      localityId,
      coversEntireCity: draftValue.coversEntireCity,
      stateName: state?.name,
      cityName: city?.name,
      localityName: locality?.name ?? null,
    };
  }

  function addArea() {
    if (!draft.stateId || !draft.cityId) return;
    const localityId = draft.coversEntireCity ? "" : draft.localityId;
    if (isDuplicate(areas, draft.stateId, draft.cityId, localityId)) return;

    setAreas((prev) => [...prev, draftToArea(draft)]);
    setDraft({ stateId: "", cityId: "", localityId: "", coversEntireCity: false });
  }

  function removeArea(index) {
    setAreas((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSave() {
    // If state+city are picked but "Add" was never clicked, include it anyway —
    // otherwise the selection silently vanishes even though Save reports success.
    const pendingLocalityId = draft.coversEntireCity ? "" : draft.localityId;
    const hasPendingDraft =
      draft.stateId && draft.cityId && !isDuplicate(areas, draft.stateId, draft.cityId, pendingLocalityId);
    const areasToSave = hasPendingDraft ? [...areas, draftToArea(draft)] : areas;

    startTransition(async () => {
      const result = await action(
        professionalId,
        areasToSave.map(({ stateId, cityId, localityId, coversEntireCity }) => ({
          stateId,
          cityId,
          localityId: localityId || null,
          coversEntireCity: !!coversEntireCity,
        })),
      );
      if (result.success) {
        toast.success(result.message);
        setAreas(areasToSave);
        setDraft({ stateId: "", cityId: "", localityId: "", coversEntireCity: false });
        setTimeout(() => onSuccess?.(), 400);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {areas.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("form.noAreas")}</p>
        ) : (
          areas.map((area, index) => (
            <Badge key={index} variant="outline" className="gap-1.5 py-1.5 pr-1.5 font-normal">
              {area.coversEntireCity
                ? t("form.entireCityChip", { city: area.cityName, state: area.stateName })
                : `${area.localityName ? `${area.localityName}, ` : ""}${area.cityName}, ${area.stateName}`}
              <button type="button" onClick={() => removeArea(index)} className="rounded-full p-0.5 hover:bg-muted">
                <X className="size-3" />
                <span className="sr-only">{t("form.remove", { name: area.localityName || area.cityName })}</span>
              </button>
            </Badge>
          ))
        )}
      </div>

      <div className="space-y-3 rounded-lg border border-dashed p-3">
        <p className="text-xs text-muted-foreground">{t("form.areasHint")}</p>
        <LocationPicker
          states={locationData.states}
          cities={locationData.cities}
          localities={locationData.localities}
          value={draft}
          onChange={(next) => setDraft(next.cityId ? next : { ...next, coversEntireCity: false })}
          hideLocality={!!draft.cityId && draft.coversEntireCity}
        />

        {draft.cityId && (
          <div className="flex items-center gap-2">
            <Checkbox
              id="covers-entire-city"
              checked={draft.coversEntireCity}
              onCheckedChange={(checked) =>
                setDraft((prev) => ({ ...prev, coversEntireCity: checked === true, localityId: "" }))
              }
            />
            <Label htmlFor="covers-entire-city" className="font-normal">
              {t("form.entireCity")}
            </Label>
          </div>
        )}

        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={addArea}
            disabled={!draft.stateId || !draft.cityId}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            {t("common.add")}
          </Button>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isPending} className="w-full sm:w-auto">
          {isPending ? t("common.saving") : (submitLabel ?? t("form.saveAreas"))}
        </Button>
      </div>
    </div>
  );
}
