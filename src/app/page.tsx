import Link from "next/link";
import { Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/seo";

// Placeholder until the public home page (search, categories, areas) is built.
export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-logo text-white shadow-md">
        <Store className="size-8" />
      </span>
      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">{SITE_NAME}</h1>
        <p className="max-w-md text-muted-foreground">{SITE_TAGLINE}</p>
        <p className="text-sm text-muted-foreground">Website jald aa rahi hai.</p>
      </div>
      <Button asChild>
        <Link href={ROUTES.auth.loginOffice}>Staff login</Link>
      </Button>
    </main>
  );
}
