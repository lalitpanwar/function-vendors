"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { updateEmployeeStatusAction } from "@/actions/office-user/update-employee-status.action";
import {
  EMPLOYEE_STATUS_LABEL as STATUS_LABEL,
  EMPLOYEE_STATUS_OPTIONS,
  EMPLOYEE_STATUS_CONFIRM_COPY,
} from "@/data/employee-status";

export function EmployeeStatusPanel({ employee }) {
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

  const availableOptions = EMPLOYEE_STATUS_OPTIONS.filter((option) => option.code !== employee.status);
  const confirmCopy = targetStatus ? EMPLOYEE_STATUS_CONFIRM_COPY[targetStatus] : null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-muted-foreground">Current status:</span>
      <StatusBadge status={STATUS_LABEL[employee.status] ?? employee.status} />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" disabled={isPending} className="ml-auto">
            Change Status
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
        description={confirmCopy ? confirmCopy.description(employee.user?.name) : undefined}
        confirmLabel={EMPLOYEE_STATUS_OPTIONS.find((o) => o.code === targetStatus)?.label ?? "Continue"}
        variant={confirmCopy?.variant ?? "destructive"}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
