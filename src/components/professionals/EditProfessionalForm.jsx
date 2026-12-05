"use client";

import { useActionState, useEffect } from "react";
import { TriangleAlertIcon } from "lucide-react";
import { toast } from "sonner";

import { updateProfessionalProfileAction } from "@/actions/professional/update-professional-profile.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState = {
  success: false,
  errors: {},
  message: "",
};

export function EditProfessionalForm({ professional, onSuccess, onCancel}) {
  const boundAction = updateProfessionalProfileAction.bind(null, professional.id);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
      setTimeout(() => {
        toast.success(state.message || "Profile updated.");
      }, 150);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="edit-name">Name</Label>
        <Input id="edit-name" name="name" defaultValue={professional.user?.name ?? ""} placeholder="Full name" />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="edit-phone">Phone</Label>
          <Input
            id="edit-phone"
            name="phone"
            defaultValue={professional.user?.phone ?? ""}
            placeholder="10-digit mobile number"
          />
          {state?.errors?.phone && <p className="text-sm text-destructive">{state.errors.phone}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-email">Email (optional)</Label>
          <Input
            id="edit-email"
            name="email"
            type="email"
            defaultValue={professional.user?.email ?? ""}
            placeholder="name@example.com"
          />
          {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="edit-experience">Experience (years, optional)</Label>
        <Input
          id="edit-experience"
          name="experience"
          type="number"
          min="0"
          max="75"
          defaultValue={professional.experience ?? ""}
          placeholder="e.g. 5"
        />
        {state?.errors?.experience && <p className="text-sm text-destructive">{state.errors.experience}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="edit-bio">Bio (optional)</Label>
        <Textarea
          id="edit-bio"
          name="bio"
          defaultValue={professional.bio ?? ""}
          placeholder="Short introduction about this professional"
        />
        {state?.errors?.bio && <p className="text-sm text-destructive">{state.errors.bio}</p>}
      </div>

      {!state.success && state.message && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
