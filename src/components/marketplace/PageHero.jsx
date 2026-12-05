import { cn } from "@/lib/utils";
import { SeoBreadcrumbs } from "@/components/marketplace/SeoBreadcrumbs";

/**
 * PageHero
 *
 * Light brand-tinted (lavender) header band shared by every marketplace listing/browse page —
 * breadcrumbs, an optional icon, title + subtitle, optional meta pills, and
 * an optional slot underneath (switchers, search).
 *
 * @param {React.ReactNode} [icon] - already-rendered icon (e.g. <ProfessionIcon />)
 * @param {React.ReactNode} [meta] - small pills under the subtitle (counts, location)
 * @param {string} [titleClassName] / [subtitleClassName] - override the type size (e.g. a quieter author page)
 * @param {React.ReactNode} [action] - control pinned to the top right, beside the breadcrumbs (e.g. a language switch)
 */
export function PageHero({ breadcrumbs, icon, eyebrow, title, subtitle, meta, action, titleClassName, subtitleClassName, children }) {
  return (
    <section className="border-b border-brand-line bg-brand-soft">
      <div className="mx-auto max-w-6xl space-y-4 px-4 pt-4 pb-6 sm:space-y-5 sm:px-6 sm:pt-6 sm:pb-10">
        {action ? (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">{breadcrumbs && <SeoBreadcrumbs items={breadcrumbs} />}</div>
            <div className="shrink-0">{action}</div>
          </div>
        ) : (
          breadcrumbs && <SeoBreadcrumbs items={breadcrumbs} />
        )}

        <div className="flex items-start gap-4">
          {icon}
          <div className="min-w-0 space-y-1.5 sm:space-y-2">
            {eyebrow && <p className="text-xs font-semibold text-muted-foreground sm:text-sm">{eyebrow}</p>}
            <h1
              className={cn(
                "font-display text-2xl leading-tight font-extrabold tracking-tight text-ink sm:text-3xl lg:text-4xl",
                titleClassName,
              )}
            >
              {title}
            </h1>
            {subtitle && <p className={cn("max-w-2xl text-sm text-muted-foreground sm:text-base", subtitleClassName)}>{subtitle}</p>}
            {meta && <div className="flex flex-wrap gap-2 pt-1">{meta}</div>}
          </div>
        </div>

        {children}
      </div>
    </section>
  );
}

/** Small neutral pill used in PageHero's `meta` row. */
export function HeroPill({ icon: Icon, children, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-white px-3 py-1 text-xs font-medium text-brown",
        className,
      )}
    >
      {Icon && <Icon className="size-3.5 text-muted-foreground" />}
      {children}
    </span>
  );
}

/** Section title used across marketplace pages. */
export function SectionHeading({ eyebrow, title, subtitle, align = "center", action }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between",
      )}
    >
      <div className="space-y-2">
        {eyebrow && <p className="text-sm font-semibold text-foreground">{eyebrow}</p>}
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h2>
        {subtitle && <p className="max-w-xl text-sm text-muted-foreground sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
