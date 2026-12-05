"use client";

import { cn } from "@/lib/utils";

/**
 * EmptyState
 *
 * Used inside DataTable, pages, or panels when there's nothing to show.
 *
 * @param {React.ReactNode} [icon] - An already-rendered icon element, e.g. `<Users className="size-5" />`.
 *   Pass an element, not a component reference — a bare component reference (e.g. `icon={Users}`)
 *   can't cross the Server -> Client boundary when this is rendered from an async Server Component.
 * @param {string} title
 * @param {string} [description]
 * @param {React.ReactNode} [action] - Typically a <Button>.
 * @param {string} [className]
 */
export default function EmptyState({ icon, title, description, action, className, ...props }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-6 py-16 text-center",
        className
      )}
      {...props}
    >
      {icon ? (
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          {icon}
        </span>
      ) : null}

      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description ? (
          <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>

      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}


