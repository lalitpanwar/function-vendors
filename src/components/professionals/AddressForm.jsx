"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { TriangleAlertIcon } from "lucide-react";

import { updateProfessionalAddressAction } from "@/actions/professional/update-professional-address.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/components/i18n/LanguageProvider";
import { LocationPicker } from "./LocationPicker";

const initialState = { success: false, errors: {}, message: "" };

export function AddressForm({
  professionalId,
  address,
  locationData,
  onSuccess,
  submitLabel,
  action = updateProfessionalAddressAction,
}) {
  const boundAction = action.bind(null, professionalId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const t = useT();

  const [location, setLocation] = useState({
    stateId: address?.stateId ?? "",
    cityId: address?.cityId ?? "",
    localityId: address?.localityId ?? "",
  });

  useEffect(() => {
    if (state.success) {
      toast.success(state.message || t("form.addressSaved"));
      setTimeout(() => onSuccess?.(), 400);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <LocationPicker
        states={locationData.states}
        cities={locationData.cities}
        localities={locationData.localities}
        value={location}
        onChange={setLocation}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="addressLine1">{t("form.addressLine1")}</Label>
          <Input
            id="addressLine1"
            name="addressLine1"
            defaultValue={address?.addressLine1 ?? ""}
            placeholder={t("form.addressLine1Placeholder")}
          />
          {state?.errors?.addressLine1 && (
            <p className="text-sm text-destructive">{state.errors.addressLine1}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="addressLine2">{t("form.addressLine2")}</Label>
          <Input id="addressLine2" name="addressLine2" defaultValue={address?.addressLine2 ?? ""} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="landmark">{t("form.landmark")}</Label>
          <Input id="landmark" name="landmark" defaultValue={address?.landmark ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pincode">{t("form.pincode")}</Label>
          <Input id="pincode" name="pincode" defaultValue={address?.pincode ?? ""} maxLength={6} inputMode="numeric" />
          {state?.errors?.pincode && (
            <p className="text-sm text-destructive">{state.errors.pincode}</p>
          )}
        </div>
      </div>

      {!state.success && state.message && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending ? t("common.saving") : (submitLabel ?? t("form.saveAddress"))}
        </Button>
      </div>
    </form>
  );
}
