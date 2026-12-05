import { MessageCircle, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { brandButton } from "@/components/marketplace/brand-button";
import { cn } from "@/lib/utils";

/** Digits-only Indian mobile number -> "919845125622" (no +, no spaces) for tel:/wa.me links. */
function toE164(phone) {
  return `91${(phone ?? "").replace(/\D/g, "").slice(-10)}`;
}

/** `tel:` link for an Indian mobile number — shared by the Call button and the dial QR. */
export function telHref(phone) {
  return `tel:+${toE164(phone)}`;
}

/** Solid brand `tel:` link — the marketplace's main conversion action. */
export function CallButton({ phone, className, children = "Call Now", ...props }) {
  return (
    <Button asChild className={cn(brandButton({ variant: "call", size: "lg" }), className)} {...props}>
      <a href={telHref(phone)}>
        <Phone />
        {children}
      </a>
    </Button>
  );
}

/**
 * WhatsAppButton
 *
 * Uses WhatsApp's own green, not a Hathodi color — it signals the
 * destination, not a brand choice.
 */
export function WhatsAppButton({ phone, message, className, children = "WhatsApp", ...props }) {
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return (
    <Button asChild className={cn(brandButton({ variant: "whatsapp", size: "lg" }), className)} {...props}>
      <a href={`https://wa.me/${toE164(phone)}${query}`} target="_blank" rel="noopener noreferrer">
        <MessageCircle />
        {children}
      </a>
    </Button>
  );
}
