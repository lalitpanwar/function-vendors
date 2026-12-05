"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CircleCheck, Loader2, LogIn, TriangleAlertIcon } from "lucide-react";

import { officeLoginAction } from "@/actions/auth/office-login.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/lib/routes";
import { PasswordInput } from "@/components/shared/PasswordInput";

const initialState = {
  success: false,
  values: {},
  errors: {},
  message: "",
};

export default function OfficeLoginForm({ notice }) {
  const [state, formAction, isPending] = useActionState(officeLoginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {notice && !state.message && (
        <Alert>
          <CircleCheck />
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" name="email" defaultValue={state?.values?.email ?? ""} placeholder="you@example.com" />
        {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link href={ROUTES.auth.forgotPassword} className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline">
            Forgot password?
          </Link>
        </div>
        <PasswordInput id="password" name="password" />
        {state?.errors?.password && <p className="text-sm text-destructive">{state.errors.password}</p>}
      </div>

      {!state.success && state.message && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="w-full">
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Signing In...
          </>
        ) : (
          <>
            <LogIn className="size-4" />
            Sign In
          </>
        )}
      </Button>
    </form>
  );
}
