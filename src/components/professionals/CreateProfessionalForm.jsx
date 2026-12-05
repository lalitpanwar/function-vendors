"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Info, TriangleAlertIcon } from "lucide-react";
import { toast } from "sonner";

import { createProfessionalAction } from "@/actions/professional/create-professional.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const initialState = {
  success: false,
  errors: {},
  message: "",
};

function FieldError({ error }) {
  if (!error) return null;
  return <p className="text-sm text-destructive">{error}</p>;
}

/**
 * Quick add: only name + mobile are required. Saving takes staff straight
 * to the new profile, where the step form continues with address → work →
 * service areas → verification call.
 */
export default function CreateProfessionalForm({ onSuccess, onCancel }) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(createProfessionalAction, initialState);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    if (state.success && state.data?.id) {
      onSuccess?.();
      router.push(`${ROUTES.manage.professionalDetail(state.data.id)}?new=1`);
      // Dialog and Toaster both portal into the browser's top layer, where
      // stacking is insertion-order based — wait for the dialog's close
      // transition to finish before showing the toast (see CreateEmployeeForm).
      setTimeout(() => {
        toast.success("Professional added — now complete the profile.");
      }, 150);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const existingId = state.data?.existingProfessionalId;

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="name">Full name *</Label>
        <Input id="name" name="name" placeholder="e.g. Ramesh Kumar / रमेश कुमार" autoFocus defaultValue={state.values?.name} />
        <FieldError error={state?.errors?.name} />
      </div>

      <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Mobile number *</Label>
          <div className="flex">
            <span className="inline-flex items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground">
              +91
            </span>
            <Input
              id="phone"
              name="phone"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit mobile"
              defaultValue={state.values?.phone}
              className="rounded-l-none"
            />
          </div>
          <FieldError error={state?.errors?.phone} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="experience">Experience</Label>
          <Input id="experience" name="experience" type="number" min="0" max="75" placeholder="Years" defaultValue={state.values?.experience} />
          <FieldError error={state?.errors?.experience} />
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          aria-expanded={showMore}
        >
          <ChevronDown className={cn("size-4 transition-transform", showMore && "rotate-180")} />
          Email & bio (optional)
        </button>

        {/* Kept mounted (just hidden) so typed values survive collapsing. */}
        <div className={cn("mt-4 space-y-5", !showMore && "hidden")}>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="name@example.com" defaultValue={state.values?.email} />
            <FieldError error={state?.errors?.email} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" name="bio" placeholder="Short introduction about this professional" defaultValue={state.values?.bio} />
            <FieldError error={state?.errors?.bio} />
          </div>
        </div>
      </div>

      {!state.success && state.message ? (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription className="space-y-2">
            <p>{state.message}</p>
            {existingId && (
              <Link
                href={ROUTES.manage.professionalDetail(existingId)}
                onClick={onCancel}
                className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4"
              >
                Open existing profile <ArrowRight className="size-3.5" />
              </Link>
            )}
          </AlertDescription>
        </Alert>
      ) : (
        <p className="flex gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
          <Info className="mt-px size-4 shrink-0" />
          After saving you&apos;ll go straight to the profile to add address, work & prices and service areas,
          then the verification call. The profile is assigned to you.
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending ? "Saving..." : "Save & continue"}
          {!isPending && <ArrowRight className="size-4" />}
        </Button>
      </div>
    </form>
  );
}
