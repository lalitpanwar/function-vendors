"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { updateEmployeeStatusAction } from "@/actions/office-user/update-employee-status.action";
import { EMPLOYEE_STATUS_OPTIONS as STATUS_OPTIONS, EMPLOYEE_STATUS_CONFIRM_COPY as CONFIRM_COPY } from "@/data/employee-status";

export function EmployeeRowActions({ employee }) {
  const [targetStatus, setTargetStatus] = useState(null);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const result = await updateEmployeeStatusAction(employee.userId, targetStatus);

      if (result?.success) {
        toast.success(result.message);
        setTargetStatus(null);
      } else {
        toast.error(result?.message || "Something went wrong.");
      }
    });
  }

  const availableOptions = STATUS_OPTIONS.filter(
    (option) => option.code !== employee.statusCode
  );
  const confirmCopy = targetStatus ? CONFIRM_COPY[targetStatus] : null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" disabled={isPending}>
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Open actions</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          {availableOptions.map((option) => (
            <DropdownMenuItem key={option.code} onClick={() => setTargetStatus(option.code)}>
              {option.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={!!targetStatus}
        onOpenChange={(open) => !open && setTargetStatus(null)}
        title={confirmCopy?.title}
        description={confirmCopy ? confirmCopy.description(employee.name) : undefined}
        confirmLabel={STATUS_OPTIONS.find((o) => o.code === targetStatus)?.label ?? "Continue"}
        variant={confirmCopy?.variant ?? "destructive"}
        onConfirm={handleConfirm}
      />
    </>
  );
}
