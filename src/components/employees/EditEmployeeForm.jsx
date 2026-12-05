"use client";

import { useActionState, useEffect, useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, TriangleAlertIcon } from "lucide-react";
import { toast } from "sonner";

import { updateEmployeeProfileAction } from "@/actions/office-user/update-employee-profile.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const initialState = { success: false, errors: {}, message: "" };

export function EditEmployeeForm({ employee, employees = [], canAssignManager = false, onSuccess, onCancel }) {
  const boundAction = updateEmployeeProfileAction.bind(null, employee.id);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  const [joiningDate, setJoiningDate] = useState(new Date(employee.joiningDate));
  const [managerId, setManagerId] = useState(employee.managerId ?? "");

  // Only Admin/Executive can be picked as a manager (see src/lib/permissions.js)
  const eligibleManagers = employees.filter(
    (e) =>
      e.id !== employee.id &&
      e.user?.roles?.some((userRole) => ["ADMIN", "EXECUTIVE"].includes(userRole.role.code))
  );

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
        <Label htmlFor="edit-emp-name">Name</Label>
        <Input id="edit-emp-name" name="name" defaultValue={employee.user?.name ?? ""} placeholder="Full name" />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="edit-emp-email">Email</Label>
          <Input
            id="edit-emp-email"
            name="email"
            type="email"
            defaultValue={employee.user?.email ?? ""}
            placeholder="name@hathodi.com"
          />
          {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-emp-phone">Phone</Label>
          <Input
            id="edit-emp-phone"
            name="phone"
            defaultValue={employee.user?.phone ?? ""}
            placeholder="10-digit mobile number"
          />
          {state?.errors?.phone && <p className="text-sm text-destructive">{state.errors.phone}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Joining Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" className="w-full justify-start font-normal">
                <CalendarIcon className="h-4 w-4" />
                {joiningDate ? format(joiningDate, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={joiningDate} onSelect={setJoiningDate} />
            </PopoverContent>
          </Popover>
          <input type="hidden" name="joiningDate" value={joiningDate ? joiningDate.toISOString() : ""} />
          {state?.errors?.joiningDate && <p className="text-sm text-destructive">{state.errors.joiningDate}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Manager (optional)</Label>
          <Select
            name={canAssignManager ? "managerId" : undefined}
            value={managerId}
            onValueChange={setManagerId}
            disabled={!canAssignManager}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="No manager" />
            </SelectTrigger>
            <SelectContent>
              {eligibleManagers.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.user?.name || e.employeeCode}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!canAssignManager && (
            <>
              {/* A disabled Select's own hidden input won't be submitted with
                  the form — carry the unchanged value separately so saving
                  other fields as a non-admin doesn't look like a manager change. */}
              <input type="hidden" name="managerId" value={employee.managerId ?? ""} />
              <p className="text-xs text-muted-foreground">Only Admins can change this.</p>
            </>
          )}
          {state?.errors?.managerId && <p className="text-sm text-destructive">{state.errors.managerId}</p>}
        </div>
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
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
