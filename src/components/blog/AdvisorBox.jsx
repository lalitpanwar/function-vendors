import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";

import { PhotoAvatar } from "@/components/shared/PhotoAvatar";

/**
 * "Technical advice by <karigar>" — a craftsperson whose hands-on know-how the
 * article is built on. The box says so in a sentence (so nobody mistakes them
 * for the writer) and links to their Hathodi profile only when `advisor.href`
 * is set (they are listed and live). The safety line is shown once per article.
 */
export function AdvisorBox({ advisor, eyebrow, whyText, profileLabel, notListedLabel, safetyNote, locale }) {
  if (!advisor?.name) return null;

  return (
    <aside lang={locale} className="space-y-3 rounded-xl border bg-brand-soft/60 p-4">
      <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{eyebrow}</p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <PhotoAvatar src={advisor.avatarUrl} name={advisor.name} className="size-12" initialsClassName="text-base" />
        <div className="min-w-0 flex-1 basis-40">
          <p className="text-sm leading-snug font-semibold break-words text-ink">{advisor.name}</p>
          <p className="text-xs leading-snug break-words text-muted-foreground">{advisor.trade || notListedLabel}</p>
        </div>
        {advisor.href && (
          <Link
            href={advisor.href}
            prefetch={false}
            className="ml-15 inline-flex items-center gap-1 text-xs font-semibold text-ink hover:underline sm:ml-0 sm:shrink-0"
          >
            {profileLabel}
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
      <p className="text-[13px] leading-relaxed text-foreground/80">{whyText(advisor.name)}</p>
      <p className="flex items-start gap-2 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
        <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
        {safetyNote}
      </p>
    </aside>
  );
}
