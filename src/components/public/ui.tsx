import Link from "next/link";
import { BadgeCheck } from "lucide-react";

import { cn } from "@/lib/utils";

/** Round green tick sitting on the rim of a round photo. Put it inside a `relative` wrapper the size of the photo. */
export function AvatarTick({ className }: { className?: string }) {
  return (
    <span
      title="Verified"
      className={cn(
        "absolute top-[85.36%] left-[85.36%] flex aspect-square w-[clamp(14px,20%,28px)] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white",
        className,
      )}
    >
      <BadgeCheck className="size-[70%]" strokeWidth={2.5} />
      <span className="sr-only">Verified</span>
    </span>
  );
}

export type Crumb = { label: string; href?: string };

/** Soft blue band at the top of every listing page: breadcrumbs, icon, title, subtitle, optional extra content. */
export function PageHero({ crumbs, icon, title, subtitle, children }: { crumbs: Crumb[]; icon?: React.ReactNode; title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b bg-white">
      <div className="mx-auto max-w-6xl space-y-4 px-4 pt-4 pb-8 sm:pt-6 sm:pb-10">
        <nav aria-label="breadcrumb" className="text-sm text-muted-foreground">
          {crumbs.map((crumb, index) => (
            <span key={crumb.label}>
              {index > 0 && <span className="mx-1.5">/</span>}
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-primary hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-foreground">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
        <div className="flex items-start gap-4">
          {icon}
          <div className="min-w-0 space-y-2">
            <h1 className="font-display text-2xl leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
            {subtitle && <p className="max-w-2xl text-muted-foreground sm:text-lg">{subtitle}</p>}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h2>
        {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Pill button used across the public site. */
export const btn = {
  base: "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors",
  primary: "bg-primary text-white hover:bg-[#4f24c9]",
  outline: "border border-[#e4e4e7] bg-white text-ink hover:border-primary hover:text-primary",
  call: "bg-emerald-700 text-white hover:bg-emerald-800",
  whatsapp: "bg-[#25D366] text-white hover:bg-[#1fbd5a]",
  light: "bg-white text-primary hover:bg-accent",
  onBlue: "border border-white/60 text-white hover:bg-white/10",
};
