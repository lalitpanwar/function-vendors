"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRightLeft, HardHat } from "lucide-react";
import { toast } from "sonner";

import { reassignAllProfessionalsAction } from "@/actions/professional/assign-professional.action";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ROUTES } from "@/lib/routes";

/**
 * Employee page: how many professionals this employee is responsible for,
 * and a one-step "move them all to…" — required before terminating them.
 */
export function ReassignProfessionalsCard({ employeeId, employeeName, count, employees }) {
  const [target, setTarget] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const targetName = employees.find((e) => e.id === target)?.name;

  function handleMove() {
    startTransition(async () => {
      const result = await reassignAllProfessionalsAction(employeeId, target);
      if (result?.success) {
        toast.success(result.message);
        setTarget("");
        setConfirmOpen(false);
      } else {
        toast.error(result?.message || "Something went wrong.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-muted">
          <HardHat className="size-5" />
        </span>
        <div>
          <p className="text-2xl font-semibold leading-none">{count}</p>
          <p className="text-sm text-muted-foreground">
            professional{count === 1 ? "" : "s"} assigned to {employeeName || "this employee"}
          </p>
        </div>
        {count > 0 && (
          <Button variant="link" size="sm" asChild className="ml-auto">
            <Link href={ROUTES.manage.professionals}>View list</Link>
          </Button>
        )}
      </div>

      {count > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select value={target} onValueChange={setTarget}>
            <SelectTrigger className="w-full sm:flex-1">
              <SelectValue placeholder="Move all to…" />
            </SelectTrigger>
            <SelectContent>
              {employees.map((employee) => (
                <SelectItem key={employee.id} value={employee.id}>
                  {employee.name} · {employee.employeeCode}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setConfirmOpen(true)} disabled={!target || isPending}>
            <ArrowRightLeft className="size-4" />
            Move all
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Move ${count} professional${count === 1 ? "" : "s"}?`}
        description={`All professionals assigned to ${employeeName} will be assigned to ${targetName}. Each move is recorded in the activity log.`}
        confirmLabel="Move all"
        variant="default"
        onConfirm={handleMove}
      />
    </div>
  );
}
