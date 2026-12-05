"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * FormDialog
 *
 * Generic "open a form in a dialog, close it when the form succeeds" wrapper.
 * `children` is a render-prop that receives a `close` function — pass it to
 * your form's `onSuccess` so it closes the dialog once the submit succeeds.
 *
 * Clicking outside (or losing focus to another element) does NOT close it —
 * forms can hold unsaved input, so dismissal only happens via the explicit
 * close/cancel button or Escape, never an accidental outside click.
 *
 * @param {React.ReactNode} trigger - Element that opens the dialog (e.g. a <Button>).
 * @param {string} title
 * @param {string} [description]
 * @param {(close: () => void) => React.ReactNode} children
 * @param {string} [contentClassName]
 */
export function FormDialog({ trigger, title, description, children, contentClassName }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent
        className={cn("max-h-[85vh] overflow-y-auto sm:max-w-xl", contentClassName)}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>

        {children(close)}
      </DialogContent>
    </Dialog>
  );
}
