"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { TriangleAlertIcon } from "lucide-react";

import { updateOwnUserBasicInfoAction } from "@/actions/user/update-own-user-basic-info.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = { success: false, errors: {}, message: "" };

/**
 * EditBasicProfileForm
 *
 * Name/email/phone form used inside ProfileCard's edit dialog — the same
 * three User-model fields for every account type. Whichever field is this
 * account's sign-in ID is read-only: phone for professionals (OTP login),
 * email for staff (office login) — matched server-side too, not just here.
 */
export function EditBasicProfileForm({ userId, user, revalidatePathValue, phoneEditable, emailEditable, onSuccess }) {
  const boundAction = updateOwnUserBasicInfoAction.bind(null, userId, revalidatePathValue);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  useEffect(() => {
    if (state.success) {
      toast.success(state.message || "Profile updated.");
      onSuccess?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="profile-name">Name</Label>
        <Input id="profile-name" name="name" defaultValue={user.name ?? ""} placeholder="e.g. Ramesh Kumar" />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="profile-email">Email{phoneEditable ? "" : " (optional)"}</Label>
        <Input
          id="profile-email"
          type="email"
          name="email"
          defaultValue={user.email ?? ""}
          placeholder="name@example.com"
          required={phoneEditable}
          readOnly={!emailEditable}
          className={emailEditable ? undefined : "bg-muted"}
        />
        {!emailEditable && <p className="text-xs text-muted-foreground">Your login email — can&apos;t be changed here.</p>}
        {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="profile-phone">Phone</Label>
        <Input
          id="profile-phone"
          name="phone"
          defaultValue={user.phone ?? ""}
          readOnly={!phoneEditable}
          className={phoneEditable ? undefined : "bg-muted"}
        />
        {!phoneEditable && <p className="text-xs text-muted-foreground">Your login number — can&apos;t be changed here.</p>}
        {state?.errors?.phone && <p className="text-sm text-destructive">{state.errors.phone}</p>}
      </div>

      {!state.success && state.message && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}
