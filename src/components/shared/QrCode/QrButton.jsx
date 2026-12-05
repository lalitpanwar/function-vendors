"use client";

import { useState } from "react";
import { QrCode as QrIcon, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { QrCode } from "@/components/shared/QrCode/QrCode";
import { cn } from "@/lib/utils";

/**
 * QrButton — an icon button that opens a popup with a QR code for `value`
 * (e.g. a profile URL), so someone on a desktop can scan it with a phone and
 * the page opens there. Reusable anywhere a link should be shareable on mobile.
 *
 * @param {string} value - URL (or any text) to encode
 * @param {string} title - heading in the popup, e.g. the professional's name
 * @param {string} [description] - line under the heading
 * @param {string} [label="Show QR code"] - accessible name / tooltip of the button
 * @param {string} [className] - styling for the trigger button
 * @param {"icon"|"labelled"} [variant="icon"]
 */
export function QrButton({
  value,
  title,
  description = "Scan this with your phone camera to open it there.",
  label = "Show QR code",
  className,
  variant = "icon",
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        title={label}
        className={cn(
          variant === "icon"
            ? "inline-flex size-9 shrink-0 items-center justify-center rounded-full border bg-card text-foreground transition-colors hover:bg-secondary"
            : "inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary",
          className
        )}
      >
        <QrIcon className="size-4" aria-hidden />
        {variant === "labelled" && <span>{label}</span>}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xs text-center sm:max-w-sm">
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
          <div className="mx-auto rounded-2xl bg-white p-4 ring-1 ring-black/5">
            <QrCode value={value} size={224} label={`QR code for ${title}`} />
          </div>
          <p className="break-all text-xs text-muted-foreground">{value}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
