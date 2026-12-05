"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useT } from "@/components/i18n/LanguageProvider";

/**
 * Cascading State -> City -> Locality picker. Filters the given flat
 * states/cities/localities arrays client-side (master data is small, no
 * need to round-trip per selection).
 */
export function LocationPicker({
  states,
  cities,
  localities,
  value,
  onChange,
  namePrefix = "",
  hideLocality = false,
}) {
  const t = useT();
  const availableCities = cities.filter((city) => city.stateId === value.stateId);
  const availableLocalities = localities.filter((locality) => locality.cityId === value.cityId);

  return (
    <div className={`grid gap-4 ${hideLocality ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
      <div className="space-y-1.5">
        <Label>{t("form.state")}</Label>
        <Select
          name={`${namePrefix}stateId`}
          value={value.stateId}
          onValueChange={(stateId) => onChange({ stateId, cityId: "", localityId: "" })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t("form.selectState")} />
          </SelectTrigger>
          <SelectContent>
            {states.map((state) => (
              <SelectItem key={state.id} value={state.id}>
                {state.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>{t("form.city")}</Label>
        <Select
          name={`${namePrefix}cityId`}
          value={value.cityId}
          onValueChange={(cityId) => onChange({ ...value, cityId, localityId: "" })}
          disabled={!value.stateId}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t("form.selectCity")} />
          </SelectTrigger>
          <SelectContent>
            {availableCities.map((city) => (
              <SelectItem key={city.id} value={city.id}>
                {city.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!hideLocality && (
        <div className="space-y-1.5">
          <Label>{t("form.locality")}</Label>
          <Select
            name={`${namePrefix}localityId`}
            value={value.localityId}
            onValueChange={(localityId) => onChange({ ...value, localityId })}
            disabled={!value.cityId}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("form.selectLocality")} />
            </SelectTrigger>
            <SelectContent>
              {availableLocalities.map((locality) => (
                <SelectItem key={locality.id} value={locality.id}>
                  {locality.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
