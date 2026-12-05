"use client";

import { useActionState, useEffect, useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, TriangleAlertIcon } from "lucide-react";
import { toast } from "sonner";

import { createEmployeeAction } from "@/actions/office-user/create-employee.action";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const initialState = {
  success: false,
  errors: {},
  message: "",
};

export default function CreateEmployeeForm({ employees = [], canAssignManager = false, onSuccess, onCancel }) {
  const [state, formAction, isPending] = useActionState(createEmployeeAction, initialState);
  const [joiningDate, setJoiningDate] = useState(new Date());
  const [managerId, setManagerId] = useState("");
  const [roleCode, setRoleCode] = useState("EXECUTIVE");

  // Only Admin/Executive can be picked as a manager (see src/lib/permissions.js)
  const eligibleManagers = employees.filter((e) =>
    e.user?.roles?.some((userRole) => ["ADMIN", "EXECUTIVE"].includes(userRole.role.code))
  );

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
      // Wait for the dialog's close transition to finish before showing the
      // toast. Dialog and Toaster both portal into the browser's top layer,
      // where stacking is insertion-order based (z-index has no effect) —
      // firing the toast while the dialog overlay is still mounted lets the
      // overlay swallow clicks meant for the toast's close button.
      setTimeout(() => {
        toast.success(state.message || "Employee created successfully.");
      }, 150);
    }
    // Errors are shown inline (below) instead of as a toast: the dialog
    // stays open on error, so a toast's close button would face the same
    // overlay-blocking problem with no "wait for it to close" fix available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" placeholder="Full name" />
        {state?.errors?.name && (
          <p className="text-sm text-destructive">{state.errors.name}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="name@hathodi.com" />
          {state?.errors?.email && (
            <p className="text-sm text-destructive">{state.errors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" placeholder="10-digit mobile number" />
          {state?.errors?.phone && (
            <p className="text-sm text-destructive">{state.errors.phone}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <PasswordInput id="password" name="password" placeholder="Set a login password" />
        {state?.errors?.password && (
          <p className="text-sm text-destructive">{state.errors.password}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label>Role</Label>
        <Select name="roleCode" value={roleCode} onValueChange={setRoleCode}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="EXECUTIVE">Executive</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="VERIFIER">Verifier</SelectItem>
          </SelectContent>
        </Select>
        {state?.errors?.roleCode && (
          <p className="text-sm text-destructive">{state.errors.roleCode}</p>
        )}
      </div>

      <div className={cn("grid gap-5", canAssignManager && "sm:grid-cols-2")}>
        <div className="space-y-1.5">
          <Label>Joining Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start font-normal">
                <CalendarIcon className="h-4 w-4" />
                {joiningDate ? format(joiningDate, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={joiningDate} onSelect={setJoiningDate} />
            </PopoverContent>
          </Popover>
          <input
            type="hidden"
            name="joiningDate"
            value={joiningDate ? joiningDate.toISOString() : ""}
          />
          {state?.errors?.joiningDate && (
            <p className="text-sm text-destructive">{state.errors.joiningDate}</p>
          )}
        </div>

        {canAssignManager && (
          <div className="space-y-1.5">
            <Label>Manager (optional)</Label>
            <Select name="managerId" value={managerId} onValueChange={setManagerId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="No manager" />
              </SelectTrigger>
              <SelectContent>
                {eligibleManagers.map((employee) => (
                  <SelectItem key={employee.id} value={employee.id}>
                    {employee.user?.name || employee.employeeCode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {state?.errors?.managerId && (
              <p className="text-sm text-destructive">{state.errors.managerId}</p>
            )}
          </div>
        )}
      </div>

      {!state.success && state.message && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending ? "Creating..." : "Create Employee"}
        </Button>
      </div>
    </form>
  );
}
