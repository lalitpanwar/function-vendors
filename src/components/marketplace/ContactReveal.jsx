"use client";

import { createContext, useContext, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  LockKeyhole,
  Phone,
  ScanLine,
  TriangleAlertIcon,
} from "lucide-react";

import { getContactRevealStatusAction } from "@/actions/marketplace/get-contact-reveal-status.action";
import { requestContactRevealAction } from "@/actions/marketplace/request-contact-reveal.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CallButton, telHref } from "@/components/marketplace/ContactButtons";
import { QrCode } from "@/components/shared/QrCode/QrCode";
import { LazyCustomerAuthDialog as CustomerAuthDialog } from "@/components/marketplace/LazyCustomerAuthDialog";
import { brandButton } from "@/components/marketplace/brand-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useFloatingBottomOffset } from "@/hooks/use-floating-bottom-offset";
import { cn } from "@/lib/utils";

/*
 * Contact flow, shared by three places on the profile page:
 *   <ContactRevealInline />  — "Call Now" inside the profile card (phones/tablets)
 *   <ContactRevealSidebar /> — the contact card on the right (desktop)
 *   <ContactRevealBar />     — fixed bottom bar, shown ONLY after the inline
 *                              button has scrolled out of view (phones/tablets)
 * All three read one state object from <ContactRevealProvider>, so the number is
 * fetched once and the verify / unlock dialogs open from any of them.
 *
 * The number never sits in these buttons' hrefs: each click goes through the
 * server check, and only the confirmation dialog renders the tel: link.
 */

const ContactRevealContext = createContext(null);

function useContactReveal() {
  const ctx = useContext(ContactRevealContext);
  if (!ctx) throw new Error("Contact reveal components must be inside <ContactRevealProvider>.");
  return ctx;
}

export function ContactRevealProvider({ professionalId, professionalName, startingPrice = null, children }) {
  const [revealedPhone, setRevealedPhone] = useState(null);
  const [triggerMessage, setTriggerMessage] = useState("");
  const [isChecking, startCheckTransition] = useTransition();
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  // Starts "visible" so the bottom bar never flashes before the observer runs.
  const [inlineVisible, setInlineVisible] = useState(true);
  // Until we know whether this customer already unlocked the number, show a
  // neutral state instead of a "Unlock" button that would flip to "Call" a moment later.
  const [statusLoading, setStatusLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    getContactRevealStatusAction(professionalId)
      .then((res) => {
        if (!active) return;
        if (res.unlocked) setRevealedPhone(res.phone);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [professionalId]);

  function attemptReveal() {
    if (revealedPhone) {
      setConfirmDialogOpen(true);
      return;
    }

    setTriggerMessage("");
    startCheckTransition(async () => {
      const result = await requestContactRevealAction(professionalId);
      if (result.needsVerification) {
        setAuthDialogOpen(true);
        return;
      }
      // Refresh either way so the header picks up the session (after a fresh
      // OTP login) and the updated credits-left count.
      router.refresh();
      if (result.revealed) {
        setRevealedPhone(result.phone);
        setConfirmDialogOpen(true);
      } else {
        setTriggerMessage(result.message || "Couldn't fetch this professional's number right now.");
      }
    });
  }

  const value = {
    professionalName,
    startingPrice,
    attemptReveal,
    isChecking,
    revealedPhone,
    statusLoading,
    openConfirmDialog: () => setConfirmDialogOpen(true),
    triggerMessage,
    setTriggerMessage,
    inlineVisible,
    setInlineVisible,
  };

  return (
    <ContactRevealContext.Provider value={value}>
      {children}

      <CustomerAuthDialog
        open={authDialogOpen}
        onOpenChange={setAuthDialogOpen}
        onVerified={attemptReveal}
        title="Verify your number to continue"
        description={`We'll show you ${professionalName || "this professional"}'s number once your phone is verified. It takes 10 seconds.`}
      />

      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent className="text-center sm:max-w-sm">
          <DialogHeader className="items-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <CheckCircle2 className="size-7" />
            </div>
            <DialogTitle className="font-display text-xl text-ink">Number unlocked</DialogTitle>
            <DialogDescription>Mention Hathodi when you call {professionalName || "them"}.</DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-center gap-2 rounded-xl bg-cream py-2 pr-2 pl-4">
            <p className="flex-1 font-display text-2xl font-extrabold tracking-wider text-ink">{revealedPhone}</p>
            <CopyNumberButton phone={revealedPhone} />
          </div>

          {/* Mouse devices (laptops/desktops): scan with the phone camera and it opens the dialer with this number. */}
          {revealedPhone && <DialOnPhoneQr phone={revealedPhone} />}

          <CallButton phone={revealedPhone} className="w-full" />
        </DialogContent>
      </Dialog>
    </ContactRevealContext.Provider>
  );
}

/** Copies the unlocked number, with a short "Copied" confirmation. */
function CopyNumberButton({ phone }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (old browser / insecure origin): the number is on screen anyway.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Number copied" : "Copy number"}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors hover:text-ink"
    >
      {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
    </button>
  );
}

/**
 * Desktop helper: a QR of the tel: link. Phone camera → "Call +91…" → dialer,
 * so nobody has to retype the number. Hidden on touch devices, where the
 * Call button already dials.
 */
function DialOnPhoneQr({ phone }) {
  return (
    <div className="hidden items-center gap-4 rounded-xl border p-3 text-left pointer-fine:flex">
      <QrCode value={telHref(phone)} size={112} margin={1} label={`QR code to call ${phone}`} className="shrink-0" />
      <div className="space-y-1">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <ScanLine className="size-4 text-brand" />
          Call from your phone
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Scan with your phone camera. It opens the dialer with this number ready, no typing needed.
        </p>
      </div>
    </div>
  );
}

function Message() {
  const { triggerMessage } = useContactReveal();
  if (!triggerMessage) return null;
  return (
    <Alert variant="destructive">
      <TriangleAlertIcon />
      <AlertDescription>{triggerMessage}</AlertDescription>
    </Alert>
  );
}

/**
 * Phone icon with a badge on its corner. The two states differ in shape AND
 * colour, so they read apart at a glance: a dark badge with a closed lock =
 * number locked; a green badge with a tick = unlocked (tap to call).
 */
function PhoneLockIcon({ unlocked = false }) {
  return (
    <span className="relative mr-2 inline-flex">
      <Phone className="size-5" />
      <span
        className={cn(
          "absolute -right-2.5 -bottom-2 flex size-4.5 items-center justify-center rounded-full ring-2 ring-white",
          unlocked ? "bg-emerald-500 text-white" : "bg-ink text-white",
        )}
      >
        {unlocked ? <Check className="size-3" strokeWidth={4} /> : <LockKeyhole className="size-2.5" strokeWidth={3} />}
      </span>
    </span>
  );
}

/**
 * The Call button. Same words in every state; the icon tells the visitor where
 * they stand (badge on the phone): closed lock = number locked (tap to verify and unlock), open
 * lock = already unlocked today (tap to call). The number itself is never
 * printed on the page.
 */
function CallTrigger({ className, size = "lg" }) {
  const { attemptReveal, isChecking, revealedPhone, statusLoading, openConfirmDialog } = useContactReveal();
  const classes = brandButton({ variant: "call", size, className: cn("w-full", className) });

  if (statusLoading) {
    return (
      <Button disabled className={classes}>
        <Loader2 className="animate-spin" />
        Call Now
      </Button>
    );
  }

  if (revealedPhone) {
    return (
      <Button asChild className={classes}>
        <a
          href={telHref(revealedPhone)}
          title="Number unlocked: tap to call"
          aria-label="Call Now (number unlocked)"
          onClick={(event) => {
            // Phones dial straight away. Laptops can't dial, so show the number, QR and copy instead.
            if (window.matchMedia("(pointer: fine)").matches) {
              event.preventDefault();
              openConfirmDialog();
            }
          }}
        >
          <PhoneLockIcon unlocked />
          Call Now
        </a>
      </Button>
    );
  }

  return (
    <Button
      onClick={attemptReveal}
      disabled={isChecking}
      title="Number locked: verify once with OTP to unlock"
      aria-label="Call Now (number locked, verify to unlock)"
      // Locked = a pale green button with dark green text (6.8:1), clearly lighter than the
      // solid unlocked one but still easy to read. (A faded solid green with white text was ~2:1.)
      className={cn(
        classes,
        "border border-emerald-300 bg-emerald-100 text-emerald-800 shadow-none hover:bg-emerald-200",
      )}
    >
      {isChecking ? <Loader2 className="animate-spin" /> : <PhoneLockIcon />}
      Call Now
    </Button>
  );
}

/** Phones/tablets: the Call button inside the profile card. Reports when it leaves the screen. */
export function ContactRevealInline() {
  const { setInlineVisible, startingPrice, triggerMessage } = useContactReveal();
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInlineVisible(entry.isIntersecting), {
      // threshold 0: the bar takes over as soon as the Call button has left the
      // screen completely (any part still visible keeps the bar away).
      threshold: 0,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [setInlineVisible]);

  return (
    <div ref={ref} className="space-y-3 lg:hidden">
      {startingPrice && (
        <p className="text-center text-sm text-muted-foreground sm:text-left">
          Services from <span className="font-bold text-ink">{startingPrice}</span>
        </p>
      )}
      <CallTrigger />
      <Message />
    </div>
  );
}

/** Desktop: the contact card in the right-hand column. */
export function ContactRevealSidebar() {
  const { professionalName, startingPrice } = useContactReveal();
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-24 space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
        <div className="space-y-1">
          <p className="font-display text-lg font-bold text-ink">Contact {professionalName || "this professional"}</p>
          {startingPrice && (
            <div className="pt-1">
              <p className="text-sm text-muted-foreground">Services from</p>
              <p className="font-display text-3xl leading-tight font-extrabold text-ink">{startingPrice}</p>
            </div>
          )}
        </div>
        <CallTrigger />
        <Message />
      </div>
    </aside>
  );
}

/**
 * Phones/tablets: fixed bottom bar with Call. Hidden while the inline button is
 * on screen; slides in once the visitor has scrolled past it.
 */
export function ContactRevealBar() {
  const { inlineVisible, startingPrice } = useContactReveal();
  const show = !inlineVisible;
  const barRef = useRef(null);
  // Tells the back-to-top button how tall this bar is, so the two never overlap.
  useFloatingBottomOffset(barRef, show);

  return (
    <div
      ref={barRef}
      aria-hidden={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur transition-transform duration-300 lg:hidden",
        show ? "translate-y-0" : "pointer-events-none translate-y-full",
      )}
    >
      <div className="mx-auto flex max-w-md items-center gap-3">
        {startingPrice && (
          <div className="shrink-0 leading-tight">
            <p className="text-[11px] text-muted-foreground">Starts at</p>
            <p className="font-display text-lg font-bold text-ink">{startingPrice}</p>
          </div>
        )}
        <div className="flex-1">
          <CallTrigger size="md" className="h-11" />
        </div>
      </div>
      <div className="mx-auto max-w-md">
        <Message />
      </div>
    </div>
  );
}
