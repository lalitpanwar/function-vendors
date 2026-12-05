"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

import { updateEmployeeAreasAction } from "@/actions/office-user/update-employee-areas.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LocationPicker } from "@/components/professionals/LocationPicker";

export function EmployeeAreasForm({ employeeId, existingAreas, locationData }) {
  const [isPending, startTransition] = useTransition();
  const [areas, setAreas] = useState(() =>
    existingAreas.map((area) => ({
      stateId: area.stateId ?? "",
      cityId: area.cityId ?? "",
      localityId: area.localityId ?? "",
      stateName: area.state?.name,
      cityName: area.city?.name ?? null,
      localityName: area.locality?.name ?? null,
    }))
  );
  const [draft, setDraft] = useState({ stateId: "", cityId: "", localityId: "" });

  function isDuplicate(list, candidate) {
    return list.some(
      (area) =>
        area.stateId === candidate.stateId &&
        (area.cityId || "") === (candidate.cityId || "") &&
        (area.localityId || "") === (candidate.localityId || "")
    );
  }

  function draftToArea(draftValue) {
    const state = locationData.states.find((s) => s.id === draftValue.stateId);
    const city = locationData.cities.find((c) => c.id === draftValue.cityId);
    const locality = locationData.localities.find((l) => l.id === draftValue.localityId);

    return {
      ...draftValue,
      stateName: state?.name,
      cityName: city?.name ?? null,
      localityName: locality?.name ?? null,
    };
  }

  function addArea() {
    if (!draft.stateId || isDuplicate(areas, draft)) return;

    setAreas((prev) => [...prev, draftToArea(draft)]);
    setDraft({ stateId: "", cityId: "", localityId: "" });
  }

  function removeArea(index) {
    setAreas((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSave() {
    // If a state is picked but "Add" was never clicked, include it anyway —
    // otherwise the selection silently vanishes even though Save reports success.
    const areasToSave =
      draft.stateId && !isDuplicate(areas, draft) ? [...areas, draftToArea(draft)] : areas;

    startTransition(async () => {
      const result = await updateEmployeeAreasAction(
        employeeId,
        areasToSave.map(({ stateId, cityId, localityId }) => ({
          stateId,
          cityId: cityId || null,
          localityId: localityId || null,
        }))
      );
      if (result.success) {
        toast.success(result.message);
        setAreas(areasToSave);
        setDraft({ stateId: "", cityId: "", localityId: "" });
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {areas.length === 0 ? (
          <p className="text-sm text-muted-foreground">No areas assigned yet.</p>
        ) : (
          areas.map((area, index) => (
            <Badge key={index} variant="outline" className="gap-1.5 py-1.5 pr-1.5 font-normal">
              {area.localityName ? `${area.localityName}, ` : ""}
              {area.cityName ? `${area.cityName}, ` : ""}
              {area.stateName}
              <button
                type="button"
                onClick={() => removeArea(index)}
                className="rounded-full p-0.5 hover:bg-muted"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <LocationPicker
            states={locationData.states}
            cities={locationData.cities}
            localities={locationData.localities}
            value={draft}
            onChange={setDraft}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={addArea}
          disabled={!draft.stateId}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isPending} className="w-full sm:w-auto">
          {isPending ? "Saving..." : "Save Areas"}
        </Button>
      </div>
    </div>
  );
}
