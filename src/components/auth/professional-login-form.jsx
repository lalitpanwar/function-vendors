"use client";

import { useActionState, useState, useTransition } from "react";
import { ArrowRight, Info, Loader2, ShieldCheck, TriangleAlertIcon } from "lucide-react";

import { professionalLoginAction } from "@/actions/auth/professional-login.action";
import { sendProfessionalOtpAction } from "@/actions/auth/send-professional-otp.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/components/i18n/LanguageProvider";

const initialState = {
  success: false,
  values: {},
  errors: {},
  message: "",
};

export default function ProfessionalLoginForm() {
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState("");
  const [sendError, setSendError] = useState("");
  const [isSending, startSendTransition] = useTransition();
  const [state, formAction, isPending] = useActionState(professionalLoginAction, initialState);
  const t = useT();

  function handleSendOtp() {
    setSendError("");
    startSendTransition(async () => {
      const result = await sendProfessionalOtpAction(phone);
      if (result.success) {
        setDevOtp(result.data.code);
        setOtpSent(true);
      } else {
        setSendError(result.message);
      }
    });
  }

  if (!otpSent) {
    return (
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="phone">{t("login.phone")}</Label>
          <div className="flex h-12 items-center overflow-hidden rounded-xl border bg-card focus-within:border-foreground/40 focus-within:ring-3 focus-within:ring-foreground/10">
            <span className="flex h-full items-center border-r bg-muted px-3 text-sm font-semibold">+91</span>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder={t("login.phonePlaceholder")}
              inputMode="numeric"
              autoFocus
              className="h-full rounded-none border-0 text-base shadow-none focus-visible:ring-0"
            />
          </div>
        </div>

        {sendError && (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertDescription>{sendError}</AlertDescription>
          </Alert>
        )}

        <Button onClick={handleSendOtp} size="lg" disabled={isSending || phone.length !== 10} className="w-full">
          {isSending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {t("login.sending")}
            </>
          ) : (
            <>
              {t("login.sendOtp")}
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="phone" value={phone} />

      <Alert>
        <Info />
        <AlertDescription>
          {t("login.devOtp", { code: devOtp })}
        </AlertDescription>
      </Alert>

      <div className="space-y-1.5">
        <Label htmlFor="otp">{t("login.otpSentTo", { phone })}</Label>
        <Input
          id="otp"
          name="otp"
          defaultValue={devOtp}
          maxLength={6}
          inputMode="numeric"
          className="h-12 rounded-xl text-center font-mono text-xl tracking-[0.5em]"
        />
        {state?.errors?.otp && <p className="text-sm text-destructive">{state.errors.otp}</p>}
      </div>

      {!state.success && state.message && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => {
            setOtpSent(false);
            setDevOtp("");
          }}
          className="flex-1"
        >
          {t("login.changeNumber")}
        </Button>
        <Button type="submit" size="lg" disabled={isPending} className="flex-1">
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {t("login.verifying")}
            </>
          ) : (
            <>
              <ShieldCheck className="size-4" />
              {t("login.verify")}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
