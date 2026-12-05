import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Skeleton building blocks — generic, no page knowledge. Compose these (or
 * the ready-made ones in components/marketplace/skeletons.jsx) in loading.js
 * files and Suspense fallbacks. Wrap a whole skeleton in <SkeletonRegion> so
 * screen readers hear one "loading" instead of a pile of empty boxes.
 */

/** Wrapper that announces "loading" once and hides its decorative children. */
export function SkeletonRegion({ label = "Loading", className, children, ...props }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className} {...props}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="contents">
        {children}
      </div>
    </div>
  );
}

/** N lines of text; `widths` sets each line's width (cycled); the last line is shorter by default. */
export function SkeletonText({ lines = 3, widths, lineClassName = "h-4", className }) {
  const defaults = Array.from({ length: lines }, (_, i) => (i === lines - 1 && lines > 1 ? "w-2/3" : "w-full"));
  const w = widths ?? defaults;
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn(lineClassName, w[i % w.length])} />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ className = "size-12" }) {
  return <Skeleton className={cn("shrink-0 rounded-full", className)} />;
}

/** A bordered white card — the same shell the real cards use. */
export function SkeletonCardShell({ className, children }) {
  return <div className={cn("rounded-2xl border bg-card", className)}>{children}</div>;
}

/** Responsive grid for repeated skeleton cards (same breakpoints as the real grids). */
export function SkeletonGrid({ count = 6, columns = "sm:grid-cols-2 lg:grid-cols-3", gap = "gap-3 sm:gap-5", children }) {
  return (
    <div className={cn("grid", columns, gap)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>{children}</div>
      ))}
    </div>
  );
}

/** Centered max-width page column that matches the marketplace container. */
export function SkeletonContainer({ className, children }) {
  return <div className={cn("mx-auto max-w-6xl px-4 sm:px-6", className)}>{children}</div>;
}
