"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, MailCheck, Send, TriangleAlertIcon } from "lucide-react";

import { forgotPasswordAction } from "@/actions/auth/staff-account.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/lib/routes";

const initialState = { success: false, errors: {}, message: "" };

/** Staff: ask for a password-reset link by email. */
export default function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(forgotPasswordAction, initialState);

  if (state.success) {
    return (
      <div className="space-y-4">
        <Alert>
          <MailCheck />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
        {state.data?.devLink && (
          <p className="rounded-lg bg-muted p-3 text-xs break-all text-muted-foreground">
            Dev mode (no email server set up) — open the link directly:{" "}
            <a href={state.data.devLink} className="font-medium text-foreground underline">
              {state.data.devLink}
            </a>
          </p>
        )}
        <Button asChild variant="outline" className="w-full">
          <Link href={ROUTES.auth.loginOffice}>
            <ArrowLeft className="size-4" />
            Back to sign in
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">Staff email</Label>
        <Input
          id="email"
          type="email"
          name="email"
          autoComplete="email"
          autoFocus
          defaultValue={state?.values?.email ?? ""}
          placeholder="you@example.com"
        />
        {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
      </div>

      {!state.success && state.message && Object.keys(state.errors ?? {}).length === 0 && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="w-full">
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        {isPending ? "Sending…" : "Send reset link"}
      </Button>

      <p className="text-center text-sm">
        <Link href={ROUTES.auth.loginOffice} className="text-muted-foreground hover:text-foreground hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
