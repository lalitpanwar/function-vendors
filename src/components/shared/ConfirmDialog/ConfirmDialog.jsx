"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

/**
 * ConfirmDialog
 *
 * Generic confirm-before-you-act dialog for destructive/irreversible
 * actions (delete, deactivate, etc).
 *
 * @param {React.ReactNode} trigger - Element that opens the dialog (e.g. a <Button>).
 * @param {string} title
 * @param {string} [description]
 * @param {string} [confirmLabel="Continue"]
 * @param {string} [cancelLabel="Cancel"]
 * @param {"default"|"destructive"} [variant="destructive"]
 * @param {() => void} onConfirm
 * @param {boolean} [open]
 * @param {(open: boolean) => void} [onOpenChange]
 */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel = "Continue",
  cancelLabel = "Cancel",
  variant = "destructive",
  onConfirm,
  open,
  onOpenChange,
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description ? (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          ) : null}
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction variant={variant} onClick={onConfirm}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
