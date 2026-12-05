"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { TriangleAlertIcon } from "lucide-react";

import { updateOwnProfessionalProfileAction } from "@/actions/professional/update-own-professional-profile.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AvatarUpload } from "@/components/shared/AvatarUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ROUTES } from "@/lib/routes";
import { useT } from "@/components/i18n/LanguageProvider";

const initialState = { success: false, errors: {}, message: "" };

export function OwnProfileForm({ professional, onSuccess, submitLabel }) {
  const boundAction = updateOwnProfessionalProfileAction.bind(null, professional.id);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const t = useT();

  useEffect(() => {
    if (state.success) {
      toast.success(t("form.profileSaved"));
      setTimeout(() => onSuccess?.(), 400);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="flex flex-col items-center gap-2">
        <AvatarUpload
          userId={professional.userId}
          revalidatePath={ROUTES.professional.profile}
          name={professional.user?.name}
          avatarUrl={professional.user?.avatarUrl}
          size="size-24"
        />
        <p className="text-center text-xs text-muted-foreground">{t("form.photoHint")}</p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name">{t("form.name")}</Label>
        <Input id="name" name="name" defaultValue={professional.user?.name ?? ""} placeholder={t("form.namePlaceholder")} />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="phone">{t("form.phone")}</Label>
          <Input id="phone" name="phone" defaultValue={professional.user?.phone ?? ""} readOnly className="bg-muted" />
          <p className="text-xs text-muted-foreground">{t("form.phoneHint")}</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("form.email")}</Label>
          <Input id="email" name="email" type="email" defaultValue={professional.user?.email ?? ""} />
          {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="experience">{t("form.experience")}</Label>
        <Input
          id="experience"
          name="experience"
          type="number"
          min="0"
          max="75"
          defaultValue={professional.experience ?? ""}
        />
        {state?.errors?.experience && <p className="text-sm text-destructive">{state.errors.experience}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="bio">{t("form.bio")}</Label>
        <Textarea
          id="bio"
          name="bio"
          defaultValue={professional.bio ?? ""}
          placeholder={t("form.bioPlaceholder")}
        />
        {state?.errors?.bio && <p className="text-sm text-destructive">{state.errors.bio}</p>}
      </div>

      {!state.success && state.message && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending ? t("common.saving") : (submitLabel ?? t("common.save"))}
        </Button>
      </div>
    </form>
  );
}
