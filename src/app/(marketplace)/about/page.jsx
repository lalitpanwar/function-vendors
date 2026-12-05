import { ProfessionalCta } from "@/components/marketplace/ProfessionalCta";
import Link from "next/link";
import { ArrowRight, BadgeCheck, LockKeyhole, PhoneCall, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHero, SectionHeading } from "@/components/marketplace/PageHero";
import { brandButton } from "@/components/marketplace/brand-button";
import { ROUTES } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { schemaGraph, webPageNode } from "@/lib/schema";
import { aboutSeo } from "@/lib/seo-templates";

export const metadata = buildMetadata({ ...aboutSeo(), path: ROUTES.marketplace.about });

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Every profile is verified",
    description:
      "A member of our team speaks to each professional on a video or audio call before their profile goes live. On video calls, a government ID is checked on camera.",
  },
  {
    icon: PhoneCall,
    title: "You talk to them directly",
    description:
      "There's no middleman between you and the professional. Call or WhatsApp them yourself and agree on the work.",
  },
  {
    icon: LockKeyhole,
    title: "Numbers are protected",
    description:
      "Professionals' phone numbers are shown only to customers who verify their own number with an OTP, which keeps spam and scraping out.",
  },
  {
    icon: BadgeCheck,
    title: "We act on problems",
    description: "Profiles that break our rules can be suspended or blocked by our team at any time.",
  },
];

export default function AboutPage() {
  const seo = aboutSeo();

  return (
    <div>
      <JsonLd
        data={schemaGraph(
          webPageNode({
            type: "AboutPage",
            path: ROUTES.marketplace.about,
            name: seo.title,
            description: seo.description,
          }),
        )}
      />
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        title="Trusted local help, without the guesswork"
        subtitle="Hathodi connects households with verified electricians, plumbers, carpenters, painters and more, right in their own locality."
      />

      <section className="mx-auto max-w-6xl space-y-10 px-4 py-14 sm:px-6">
        <SectionHeading align="left" title="How we keep it trustworthy" />
        <div className="grid gap-5 md:grid-cols-2">
          {PRINCIPLES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex gap-4 rounded-2xl border bg-card p-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                <Icon className="size-5" />
              </span>
              <div className="space-y-1">
                <p className="font-display font-bold text-ink">{title}</p>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
          <div className="space-y-4 rounded-2xl border bg-card p-8">
            <h2 className="font-display text-xl font-bold text-ink">Looking for a professional?</h2>
            <p className="text-muted-foreground">
              Search by service and city, compare verified profiles, and call directly.
            </p>
            <Button asChild className={brandButton()}>
              <Link href={ROUTES.marketplace.professionals}>
                Find a Professional
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <ProfessionalCta layout="card" />
        </div>
      </section>
    </div>
  );
}
