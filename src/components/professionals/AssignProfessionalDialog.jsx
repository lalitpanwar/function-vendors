"use client";

import { useState, useTransition } from "react";
import { UserCheck } from "lucide-react";
import { toast } from "sonner";

import { assignProfessionalAction } from "@/actions/professional/assign-professional.action";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const UNASSIGNED = "__none__";

/**
 * "Change" next to "Assigned to" on the professional page.
 * @param employees [{ id, name, employeeCode }] — active staff
 */
export function AssignProfessionalDialog({ professionalId, professionalName, currentEmployeeId, employees }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(currentEmployeeId ?? UNASSIGNED);
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      const result = await assignProfessionalAction(professionalId, value === UNASSIGNED ? null : value);
      if (result?.success) {
        toast.success(result.message);
        setOpen(false);
      } else {
        toast.error(result?.message || "Something went wrong.");
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setValue(currentEmployeeId ?? UNASSIGNED);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="link" size="sm" className="h-auto p-0 text-xs">
          Change
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCheck className="size-5" />
            Assign {professionalName || "professional"}
          </DialogTitle>
          <DialogDescription>
            The assigned staff member follows up on this profile — completing it and the verification call.
          </DialogDescription>
        </DialogHeader>

        <Select value={value} onValueChange={setValue}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Pick a staff member" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
            {employees.map((employee) => (
              <SelectItem key={employee.id} value={employee.id}>
                {employee.name} · {employee.employeeCode}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isPending || value === (currentEmployeeId ?? UNASSIGNED)}>
            {isPending ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
