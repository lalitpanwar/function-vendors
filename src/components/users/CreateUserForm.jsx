"use client";

import { useActionState } from "react";
import { TriangleAlertIcon } from "lucide-react";

import { createUserAction } from "@/actions/user/create-user.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/shared/PasswordInput";

const initialState = {
  success: false,
  errors: {},
  message: "",
};

export default function CreateUserForm() {
  const [state, formAction, isPending] = useActionState(createUserAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" placeholder="e.g. Ramesh Kumar" />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" placeholder="10-digit mobile number" />
        {state?.errors?.phone && <p className="text-sm text-destructive">{state.errors.phone}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email (optional)</Label>
        <Input id="email" type="email" name="email" placeholder="name@example.com" />
        {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <PasswordInput id="password" name="password" />
        {state?.errors?.password && <p className="text-sm text-destructive">{state.errors.password}</p>}
      </div>

      {!state.success && state.message && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
        {isPending ? "Creating..." : "Create User"}
      </Button>
    </form>
  );
}
