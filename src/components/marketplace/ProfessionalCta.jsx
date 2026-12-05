import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";

import { brandButton } from "@/components/marketplace/brand-button";
import { Button } from "@/components/ui/button";
import { PROFESSIONAL_CTA } from "@/data/professional-cta";
import { PROFESSIONAL_SIGNUP_ENABLED, getListMeHref } from "@/lib/site-config";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const LAYOUTS = {
  // Wide band across the home page: text left, buttons right.
  band: {
    box: "flex flex-col items-center justify-between gap-6 rounded-3xl px-6 py-10 text-center sm:px-12 md:flex-row md:text-left",
    title: "text-2xl sm:text-3xl",
    actions: "shrink-0 flex-col sm:flex-row",
    buttonSize: "lg",
  },
  // Compact card (About page): everything stacked.
  card: {
    box: "space-y-4 rounded-2xl p-8",
    title: "text-xl",
    actions: "flex-wrap",
    buttonSize: "md",
  },
};

/**
 * ProfessionalCta — the "Are you a skilled professional?" block.
 *
 * It sits on a dark surface, so its colours are chosen for that: the main
 * action is a WHITE button (a near-black button would vanish into the band)
 * and the second action is an outline in white. Wording comes from
 * data/professional-cta.js; which buttons show follows the sign-up switch:
 *   sign-up open   -> Join as Professional
 *   sign-up closed -> Message us to get listed (when a WhatsApp number is set) + Professional login
 *
 * @param {"band"|"card"} [layout="band"]
 */
export function ProfessionalCta({ layout = "band", className }) {
  const style = LAYOUTS[layout] ?? LAYOUTS.band;
  const listMeHref = getListMeHref();

  return (
    <div className={cn("bg-ink text-white", style.box, className)}>
      <div className="space-y-2">
        <h2 className={cn("font-display font-extrabold text-white", style.title)}>{PROFESSIONAL_CTA.title}</h2>
        <p className="text-white/75">
          {PROFESSIONAL_SIGNUP_ENABLED ? PROFESSIONAL_CTA.text.open : PROFESSIONAL_CTA.text.closed}
        </p>
      </div>

      <div className={cn("flex gap-2", style.actions)}>
        {PROFESSIONAL_SIGNUP_ENABLED ? (
          <Button asChild className={brandButton({ variant: "light", size: style.buttonSize, className: "rounded-full" })}>
            <Link href={ROUTES.auth.loginProfessional}>
              <BriefcaseBusiness />
              {PROFESSIONAL_CTA.join}
            </Link>
          </Button>
        ) : (
          <>
            {listMeHref && (
              <Button asChild className={brandButton({ variant: "light", size: style.buttonSize, className: "rounded-full" })}>
                <a href={listMeHref} target="_blank" rel="noopener noreferrer">
                  <BriefcaseBusiness />
                  {PROFESSIONAL_CTA.getListed}
                </a>
              </Button>
            )}
            <Button
              asChild
              className={brandButton({ variant: listMeHref ? "onDark" : "light", size: style.buttonSize })}
            >
              <Link href={ROUTES.auth.loginProfessional}>{PROFESSIONAL_CTA.login}</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
