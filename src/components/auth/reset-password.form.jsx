"use client";

import { useActionState, useState } from "react";
import { Check, KeyRound, Loader2, TriangleAlertIcon, X } from "lucide-react";

import { resetPasswordAction } from "@/actions/auth/staff-account.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { cn } from "@/lib/utils";

const initialState = { success: false, errors: {}, message: "" };

/** Live checklist for the password rule (mirrors validations/auth/password.schema.js). */
export function PasswordRules({ value }) {
  const rules = [
    { ok: value.length >= 8, label: "At least 8 characters" },
    { ok: /[A-Za-z]/.test(value), label: "A letter" },
    { ok: /\d/.test(value), label: "A number" },
  ];
  return (
    <ul className="grid gap-1 text-xs sm:grid-cols-3">
      {rules.map((rule) => (
        <li key={rule.label} className={cn("flex items-center gap-1", rule.ok ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
          {rule.ok ? <Check className="size-3.5" /> : <X className="size-3.5" />}
          {rule.label}
        </li>
      ))}
    </ul>
  );
}

/** Staff: set a new password from the emailed reset link. */
export default function ResetPasswordForm({ token, email }) {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, initialState);
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {email && (
        <p className="text-center text-sm text-muted-foreground">
          For <span className="font-medium text-foreground">{email}</span>
        </p>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="password">New password</Label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordRules value={password} />
        {state?.errors?.password && <p className="text-sm text-destructive">{state.errors.password}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" />
        {state?.errors?.confirmPassword && <p className="text-sm text-destructive">{state.errors.confirmPassword}</p>}
      </div>

      {!state.success && state.message && Object.keys(state.errors ?? {}).length === 0 && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="w-full">
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
        {isPending ? "Saving…" : "Set new password"}
      </Button>
    </form>
  );
}
