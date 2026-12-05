import { ShieldOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logoutAction } from "@/actions/auth/logout.action";

const COPY = {
  expired: {
    hi: {
      title: "दोबारा लॉग इन करें",
      body: "इस खाते का पासवर्ड बदला गया है, इसलिए पुराना लॉग इन बंद हो गया है। नए पासवर्ड से लॉग इन करें।",
      logout: "लॉग इन पेज पर जाएँ",
    },
    en: {
      title: "Please sign in again",
      body: "The password for this account was changed, so this session has ended. Sign in with the new password.",
      logout: "Go to sign in",
    },
  },
  disabled: {
    en: {
      title: "Your account is disabled",
      body: "You no longer have access to the Hathodi dashboard. If you think this is a mistake, please contact your manager or the admin.",
      logout: "Log out",
    },
  },
  blocked: {
    hi: {
      title: "आपका खाता बंद कर दिया गया है",
      body: "आपकी प्रोफ़ाइल ग्राहकों को नहीं दिख रही है और आप बदलाव नहीं कर सकते। अगर आपको लगता है कि यह गलती है, तो Hathodi सपोर्ट से संपर्क करें।",
      logout: "लॉग आउट",
    },
    en: {
      title: "Your account has been blocked",
      body: "Your profile is hidden from customers and can't be edited. If you think this is a mistake, please contact Hathodi support.",
      logout: "Log out",
    },
  },
};

/**
 * Full-page replacement for the dashboard when the signed-in account has
 * been switched off since sign-in (terminated/suspended staff, blocked
 * professional). The JWT is still valid until it expires, so this is what
 * makes the change take effect on the very next page load.
 */
export function AccountBlockedScreen({ kind, lang = "en" }) {
  const copy = COPY[kind][lang] ?? COPY[kind].en;

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-5 rounded-2xl border bg-card p-6 text-center shadow-sm sm:p-8">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldOff className="size-7" />
        </span>
        <div className="space-y-2">
          <h1 className="font-heading text-xl font-semibold">{copy.title}</h1>
          <p className="text-sm text-muted-foreground">{copy.body}</p>
        </div>
        <form action={logoutAction}>
          <Button type="submit" variant="outline" className="w-full">
            {copy.logout}
          </Button>
        </form>
      </div>
    </main>
  );
}
