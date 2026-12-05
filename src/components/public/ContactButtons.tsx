"use client";

import { useState, useTransition } from "react";
import { Check, Copy, Loader2, MessageCircle, Phone, QrCode as QrIcon, ScanLine } from "lucide-react";

import { getVendorContactAction } from "@/actions/vendor/contact.actions";
import { btn } from "@/components/public/ui";
import { QrCode } from "@/components/shared/QrCode/QrCode";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { whatsappLink } from "@/lib/public-urls";
import { cn } from "@/lib/utils";

type Kind = "call" | "whatsapp";
type Contact = { name: string; phone: string; whatsapp: string };

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className="inline-flex size-10 items-center justify-center rounded-md text-primary hover:bg-accent"
      aria-label="नंबर कॉपी करें"
    >
      {done ? <Check className="size-5 text-emerald-600" /> : <Copy className="size-5" />}
    </button>
  );
}

/**
 * Call / WhatsApp button. The number is not in the page or in any href: a tap fetches it from the server
 * and shows it in a popup (with a QR on laptops, so the phone's camera opens the dialer or the chat).
 */
export function ContactButton({ slug, kind, className, children }: { slug: string; kind: Kind; className?: string; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState<Contact | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function show() {
    setOpen(true);
    if (contact) return;
    setError("");
    start(async () => {
      const res = await getVendorContactAction(slug);
      if (res.success) setContact(res.data);
      else setError(res.message);
    });
  }

  const isCall = kind === "call";
  const number = contact ? (isCall ? contact.phone : contact.whatsapp) : "";
  const href = contact ? (isCall ? `tel:+91${contact.phone}` : whatsappLink(contact.whatsapp, `Namaste, ${contact.name} ke baare me jaankari chahiye.`)) : "#";
  const Icon = isCall ? Phone : MessageCircle;

  return (
    <>
      <button type="button" onClick={show} className={cn(btn.base, isCall ? btn.call : btn.whatsapp, className)}>
        {children ?? (
          <>
            <Icon className="size-5" /> {isCall ? "कॉल करें" : "WhatsApp करें"}
          </>
        )}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="theme-marketplace text-center sm:max-w-sm">
          <DialogHeader className="items-center">
            <div className={cn("mx-auto flex size-14 items-center justify-center rounded-full text-white", isCall ? "bg-emerald-700" : "bg-[#25D366]")}>
              <Icon className="size-7" />
            </div>
            <DialogTitle className="font-display text-xl text-ink">{isCall ? "कॉल करें" : "WhatsApp करें"}</DialogTitle>
            <DialogDescription>{contact ? `${contact.name} को ${isCall ? "फोन" : "मैसेज"} करते समय बताएँ कि आपने fved पर देखा।` : "नंबर लोड हो रहा है..."}</DialogDescription>
          </DialogHeader>

          {pending && !contact && <Loader2 className="mx-auto size-6 animate-spin text-primary" />}
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          {contact && (
            <>
              <div className="flex items-center justify-center gap-2 rounded-lg bg-[#f4f5f7] py-2 pr-2 pl-4">
                <p className="flex-1 font-display text-2xl font-extrabold tracking-wider text-ink">{number}</p>
                <CopyButton text={number} />
              </div>

              {/* Laptops / desktops (mouse): scan with the phone camera. */}
              <div className="hidden items-center gap-4 rounded-lg border p-3 text-left pointer-fine:flex">
                <QrCode value={href} size={112} margin={1} label={isCall ? `QR code to call ${number}` : `QR code to chat on WhatsApp with ${number}`} className="shrink-0" />
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                    <ScanLine className="size-4 text-primary" /> फोन से स्कैन करें
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">फोन का कैमरा खोलकर स्कैन करें। {isCall ? "डायलर में नंबर अपने आप आ जाएगा।" : "WhatsApp चैट खुल जाएगी।"}</p>
                </div>
              </div>

              <a href={href} {...(isCall ? {} : { target: "_blank", rel: "noopener noreferrer" })} className={cn(btn.base, isCall ? btn.call : btn.whatsapp, "h-12 w-full text-base")}>
                <Icon className="size-5" /> {isCall ? "अभी कॉल करें" : "WhatsApp खोलें"}
              </a>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Opens a popup with this vendor's QR code (links to the profile page), to scan from a laptop or print. */
export function ProfileQrButton({ url, name, className, iconOnly }: { url: string; name: string; className?: string; iconOnly?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="QR कोड दिखाएँ"
        title="QR कोड"
        className={cn(
          iconOnly
            ? "inline-flex size-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-accent"
            : "inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium text-[#374151] transition-colors hover:border-primary hover:text-primary",
          className,
        )}
      >
        <QrIcon className={iconOnly ? "size-7" : "size-4"} />
        {!iconOnly && "QR कोड"}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="theme-marketplace text-center sm:max-w-sm">
          <DialogTitle className="font-display text-lg text-ink">{name}</DialogTitle>
          <DialogDescription>फोन के कैमरे से स्कैन करें, इस वेंडर का पेज खुल जाएगा।</DialogDescription>
          <div className="mx-auto rounded-lg border p-3">
            <QrCode value={url} size={224} label={`${name} का QR कोड`} />
          </div>
          <p className="text-xs break-all text-muted-foreground">{url}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
