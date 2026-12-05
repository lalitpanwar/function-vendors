"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowUpRight, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { updateUserStatusAction } from "@/actions/user/update-user.action";

export function UserRowActions({ user }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const isActive = user.status === "Active";

  function handleConfirm() {
    startTransition(async () => {
      const result = await updateUserStatusAction(user.id, !isActive);

      if (result?.success) {
        toast.success(result.message);
        setConfirmOpen(false);
      } else {
        toast.error(result?.message || "Something went wrong.");
      }
    });
  }

  // Employees are managed from the Employees page (Active/On Leave/Suspended/
  // Terminated) so their access status has exactly one control point — no
  // toggle here that could drift out of sync with it.
  if (user.isEmployee) {
    return (
      <Button variant="ghost" size="sm" className="text-muted-foreground" asChild>
        <Link href={ROUTES.manage.employees}>
          Manage in Employees
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </Button>
    );
  }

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
          <DropdownMenuItem onClick={() => setConfirmOpen(true)}>
            {isActive ? "Deactivate" : "Activate"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={isActive ? "Deactivate user?" : "Activate user?"}
        description={
          isActive
            ? `${user.name} will no longer be able to sign in.`
            : `${user.name} will be able to sign in again.`
        }
        confirmLabel={isActive ? "Deactivate" : "Activate"}
        variant={isActive ? "destructive" : "default"}
        onConfirm={handleConfirm}
      />
    </>
  );
}
