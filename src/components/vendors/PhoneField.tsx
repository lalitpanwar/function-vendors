"use client";

import { CircleCheck, MessageCircle, Phone } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normalizePhone } from "@/lib/phone";
import { cn } from "@/lib/utils";

/** 10-digit Indian mobile with a +91 prefix, digits only, a live check mark and quick test links. */
export function PhoneField({
  id,
  label,
  value,
  onChange,
  error,
  disabled,
  required,
  test,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  test?: "call" | "whatsapp";
}) {
  const valid = normalizePhone(value) !== null;
  const digits = value.replace(/\D/g, "").length;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <div className={cn("flex items-center overflow-hidden rounded-md border bg-background transition-shadow focus-within:ring-3 focus-within:ring-ring/50", error && "border-destructive", disabled && "opacity-60")}>
        <span className="flex h-10 items-center gap-1.5 border-r bg-muted px-3 text-sm text-muted-foreground select-none">+91</span>
        <Input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={value}
          maxLength={14}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value.replace(/[^\d+\s-]/g, ""))}
          placeholder="98765 43210"
          aria-invalid={Boolean(error)}
          className="h-10 flex-1 rounded-none border-0 shadow-none focus-visible:ring-0"
        />
        <span className="flex w-16 items-center justify-end gap-1 pr-3 text-xs tabular-nums text-muted-foreground">
          {valid ? <CircleCheck className="size-4 text-emerald-600" /> : `${Math.min(digits, 10)}/10`}
        </span>
      </div>
      <div className="flex min-h-5 items-center justify-between gap-2">
        {error ? <p className="text-sm text-destructive">{error}</p> : <span />}
        {valid && test === "call" && (
          <a href={`tel:+91${normalizePhone(value)}`} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
            <Phone className="size-3" /> Test call
          </a>
        )}
        {valid && test === "whatsapp" && (
          <a href={`https://wa.me/91${normalizePhone(value)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
            <MessageCircle className="size-3" /> Test WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
