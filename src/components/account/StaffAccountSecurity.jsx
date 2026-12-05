"use client";

import { useActionState, useState, useTransition } from "react";
import { BadgeCheck, KeyRound, Loader2, MailWarning, Send, TriangleAlertIcon } from "lucide-react";
import { toast } from "sonner";

import { changePasswordAction, resendOwnVerificationAction } from "@/actions/auth/staff-account.action";
import { PasswordRules } from "@/components/auth/reset-password.form";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

/** Verified / not verified + "send link" — shared by the own-profile and admin views. */
export function EmailVerificationRow({ email, verified, onSend }) {
  const [isPending, startTransition] = useTransition();
  const [devLink, setDevLink] = useState(null);

  function send() {
    startTransition(async () => {
      const result = await onSend();
      if (result?.success) {
        toast.success(result.message);
        setDevLink(result.data?.devLink ?? null);
      } else {
        toast.error(result?.message || "Something went wrong.");
      }
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{email || "No email"}</p>
          {verified ? (
            <p className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <BadgeCheck className="size-3.5" />
              Verified
            </p>
          ) : (
            <p className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
              <MailWarning className="size-3.5" />
              Not verified yet
            </p>
          )}
        </div>
        {!verified && email && (
          <Button type="button" size="sm" variant="outline" onClick={send} disabled={isPending}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            Send verification link
          </Button>
        )}
      </div>
      {devLink && (
        <p className="rounded-lg bg-muted p-2 text-xs break-all text-muted-foreground">
          Dev mode (no email server) —{" "}
          <a href={devLink} className="font-medium text-foreground underline">
            open the verification link
          </a>
        </p>
      )}
    </div>
  );
}

const initialState = { success: false, errors: {}, message: "" };

function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(changePasswordAction, initialState);
  const [newPassword, setNewPassword] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="currentPassword">Current password</Label>
        <PasswordInput id="currentPassword" name="currentPassword" autoComplete="current-password" />
        {state?.errors?.currentPassword && <p className="text-sm text-destructive">{state.errors.currentPassword}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="newPassword">New password</Label>
          <PasswordInput
            id="newPassword"
            name="newPassword"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          {state?.errors?.newPassword && <p className="text-sm text-destructive">{state.errors.newPassword}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" />
          {state?.errors?.confirmPassword && <p className="text-sm text-destructive">{state.errors.confirmPassword}</p>}
        </div>
      </div>
      <PasswordRules value={newPassword} />

      {!state.success && state.message && Object.keys(state.errors ?? {}).length === 0 && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">You&apos;ll be signed out everywhere and sign in again with the new password.</p>
        <Button type="submit" disabled={isPending}>
          {isPending ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
          {isPending ? "Saving…" : "Change password"}
        </Button>
      </div>
    </form>
  );
}

/** "Account security" on the staff member's own profile page. */
export function StaffAccountSecurity({ email, emailVerified }) {
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Email</h3>
        <EmailVerificationRow email={email} verified={emailVerified} onSend={() => resendOwnVerificationAction()} />
      </section>
      <section className="space-y-3 border-t pt-6">
        <h3 className="text-sm font-semibold">Change password</h3>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
