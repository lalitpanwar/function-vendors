import Link from "next/link";
import { Hammer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";

export const metadata = {
  title: "Page not found | Hathodi",
};

/** App-wide 404 for URLs outside any section with its own not-found (dashboard, auth). */
export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-logo/10 text-logo">
        <Hammer className="size-6" />
      </span>
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-sm text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      </div>
      <Button asChild>
        <Link href={ROUTES.marketplace.home}>Go to homepage</Link>
      </Button>
    </main>
  );
}
