import Link from "next/link";
import { Store } from "lucide-react";
import { SITE_NAME } from "@/lib/seo";

/**
 * AuthCard
 *
 * Shared shell for every login page (staff login) — centered
 * branded card over a soft gradient backdrop. Always light-themed (see the
 * `.force-light` wrapper in the (auth) layout) since these pages have no
 * theme toggle.
 *
 * @param {import("lucide-react").LucideIcon} icon
 * @param {string} title
 * @param {string} description
 * @param {React.ReactNode} [topRight] - e.g. a language toggle, shown above the card
 * @param {React.ReactNode} children - the login form
 */
export function AuthCard({ icon: Icon, title, description, topRight, children }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-b from-muted via-background to-background p-4">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-48 left-1/2 size-112 -translate-x-1/2 rounded-full bg-foreground/5 blur-3xl"
      />

      <div className="relative w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-logo text-white shadow-md">
              <Store className="size-4.5" strokeWidth={2.4} />
            </span>
            <span className="font-heading text-lg font-semibold tracking-tight">{SITE_NAME}</span>
          </Link>
          {topRight}
        </div>

        <div className="space-y-6 rounded-2xl border bg-card p-6 shadow-xl shadow-black/5 ring-1 ring-black/5 sm:p-8">
          <div className="space-y-2 text-center">
            {Icon && (
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-muted text-foreground">
                <Icon className="size-6" />
              </div>
            )}
            <h1 className="text-2xl font-bold">{title}</h1>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>

          {children}
        </div>
      </div>
    </main>
  );
}
