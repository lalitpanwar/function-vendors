"use client";

import { useActionState, useState, useTransition } from "react";
import { ArrowRight, Check, Info, Loader2, ShieldCheck, Smartphone, TriangleAlertIcon } from "lucide-react";

import { customerLoginAction } from "@/actions/auth/customer-login.action";
import { sendCustomerOtpAction } from "@/actions/auth/send-customer-otp.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AUTH_DIALOG } from "@/data/login-options";
import { brandButton } from "@/components/marketplace/brand-button";

const initialState = {
  success: false,
  values: {},
  errors: {},
  message: "",
};

/**
 * CustomerAuthDialog
 *
 * The one shared phone-verification dialog used everywhere a customer needs
 * to prove their number on the marketplace (header "Login", ContactReveal,
 * /my-contacts) — phone first; a Name field only appears if that phone has
 * no account yet, otherwise it goes straight to OTP. Pure identity
 * verification only — it knows nothing about what the caller wanted the
 * verification for; call `onVerified()` and let the caller take it from there.
 */
export function CustomerAuthDialog({
  open,
  onOpenChange,
  onVerified,
  title = "Login / Sign Up",
  description = "Enter your phone number to continue — no account yet? We'll create one automatically.",
}) {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [devOtp, setDevOtp] = useState("");
  const [sendError, setSendError] = useState("");
  const [isSending, startSendTransition] = useTransition();
  // React to a successful verification inside the action itself (it runs
  // in a transition, so state updates here are fine) rather than in an
  // effect watching `verifyState`.
  const [verifyState, verifyFormAction, isVerifying] = useActionState(async (previousState, formData) => {
    const result = await customerLoginAction(previousState, formData);
    if (result.success) {
      reset();
      onOpenChange(false);
      onVerified?.();
    }
    return result;
  }, initialState);

  function reset() {
    setOtpSent(false);
    setDevOtp("");
    setSendError("");
    setName("");
  }

  function handleOpenChange(nextOpen) {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  function handleSendOtp() {
    setSendError("");
    startSendTransition(async () => {
      const result = await sendCustomerOtpAction(phone);
      if (result.success) {
        setDevOtp(result.data.code);
        setIsNewUser(result.data.isNewUser);
        setOtpSent(true);
      } else {
        setSendError(result.message);
      }
    });
  }


  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <span className="mb-1 flex size-11 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
            {otpSent ? <ShieldCheck className="size-5" /> : <Smartphone className="size-5" />}
          </span>
          <DialogTitle className="font-display text-xl text-ink">{otpSent ? "Verify your number" : title}</DialogTitle>
          <DialogDescription>{otpSent ? `Enter the OTP sent to ${phone}.` : description}</DialogDescription>
        </DialogHeader>

        {!otpSent ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="auth-phone">Phone Number</Label>
              <div className="flex h-12 items-center overflow-hidden rounded-xl border bg-card focus-within:border-foreground/40 focus-within:ring-3 focus-within:ring-foreground/10">
                <span className="flex h-full items-center border-r bg-muted px-3 text-sm font-semibold text-brown">+91</span>
                <Input
                  id="auth-phone"
                  className="h-full rounded-none border-0 text-base shadow-none focus-visible:ring-0"
                  autoFocus
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10-digit mobile number"
                  inputMode="numeric"
                />
              </div>
              <p className="text-xs text-muted-foreground">{AUTH_DIALOG.note}</p>
            </div>

            {sendError && (
              <Alert variant="destructive">
                <TriangleAlertIcon />
                <AlertDescription>{sendError}</AlertDescription>
              </Alert>
            )}

            <Button onClick={handleSendOtp} disabled={isSending || phone.length !== 10} className={brandButton({ variant: "action", size: "lg", className: "w-full" })}>
              {isSending ? <Loader2 className="size-4 animate-spin" /> : null}
              Continue
              <ArrowRight className="size-4" />
            </Button>
            <div className="rounded-xl bg-secondary/60 p-3.5">
              <p className="mb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">{AUTH_DIALOG.reasonsHeading}</p>
              <ul className="space-y-1.5 text-sm text-foreground">
                {AUTH_DIALOG.reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <form action={verifyFormAction} className="space-y-4">
            <input type="hidden" name="phone" value={phone} />

            <Alert>
              <Info />
              <AlertDescription>
                SMS isn&apos;t wired up yet — your OTP is <span className="font-mono font-semibold">{devOtp}</span>,
                already filled in below.
              </AlertDescription>
            </Alert>

            {isNewUser && (
              <div className="space-y-1.5">
                <Label htmlFor="auth-name">Your Name</Label>
                <Input id="auth-name" name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" className="h-12 rounded-xl" />
                {verifyState?.errors?.name && <p className="text-sm text-destructive">{verifyState.errors.name}</p>}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="auth-otp">OTP</Label>
              <Input id="auth-otp" name="otp" defaultValue={devOtp} maxLength={6} inputMode="numeric" className="h-12 rounded-xl text-center font-mono text-xl tracking-[0.5em]" />
              {verifyState?.errors?.otp && <p className="text-sm text-destructive">{verifyState.errors.otp}</p>}
            </div>

            {!verifyState.success && verifyState.message && (
              <Alert variant="destructive">
                <TriangleAlertIcon />
                <AlertDescription>{verifyState.message}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button type="button" onClick={reset} className={brandButton({ variant: "outline", size: "lg", className: "flex-1 px-4" })}>
                Change Number
              </Button>
              <Button type="submit" disabled={isVerifying} className={brandButton({ variant: "action", size: "lg", className: "flex-1 px-4" })}>
                {isVerifying ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                Verify
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
