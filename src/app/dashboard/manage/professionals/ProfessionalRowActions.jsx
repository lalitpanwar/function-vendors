"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Bell, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SendNotificationDialog } from "@/components/notifications/SendNotificationDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { updateProfessionalStatusAction } from "@/actions/professional/update-professional-status.action";
import {
  PROFESSIONAL_STATUS_ACTIONS as ACTIONS,
  PROFESSIONAL_STATUS_CONFIRM_COPY as CONFIRM_COPY,
  getProfessionalStatusActions,
} from "@/data/professional-status";

export function ProfessionalRowActions({ professional }) {
  const [targetAction, setTargetAction] = useState(null);
  const [isPending, startTransition] = useTransition();
  const [notifyOpen, setNotifyOpen] = useState(false);

  // Approve/Reject of a PENDING profile stays in the Verification wizard;
  // Block is available from any status (spam signups). Sending a
  // notification is available for everyone.
  const availableActions = getProfessionalStatusActions(professional.statusCode);

  function handleConfirm() {
    startTransition(async () => {
      const result = await updateProfessionalStatusAction(professional.id, targetAction);

      if (result?.success) {
        toast.success(result.message);
        setTargetAction(null);
      } else {
        toast.error(result?.message || "Something went wrong.");
      }
    });
  }

  const confirmCopy = targetAction ? CONFIRM_COPY[targetAction] : null;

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
          {/* modal={false}-style handoff: open the dialog after the menu closes */}
          <DropdownMenuItem onSelect={() => setTimeout(() => setNotifyOpen(true), 0)}>
            <Bell />
            Send notification
          </DropdownMenuItem>
          {availableActions.length > 0 && <DropdownMenuSeparator />}
          {availableActions.map((action) => (
            <DropdownMenuItem
              key={action}
              variant={ACTIONS[action].variant === "destructive" ? "destructive" : "default"}
              onClick={() => setTargetAction(action)}
            >
              {ACTIONS[action].label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <SendNotificationDialog
        professionalId={professional.id}
        professionalName={professional.name}
        open={notifyOpen}
        onOpenChange={setNotifyOpen}
      />

      <ConfirmDialog
        open={!!targetAction}
        onOpenChange={(open) => !open && setTargetAction(null)}
        title={confirmCopy?.title}
        description={confirmCopy ? confirmCopy.description(professional.name) : undefined}
        confirmLabel={targetAction ? ACTIONS[targetAction].label : "Continue"}
        variant={targetAction ? ACTIONS[targetAction].variant : "destructive"}
        onConfirm={handleConfirm}
      />
    </>
  );
}
