import Link from "next/link";
import { Store } from "lucide-react";

import { SITE_NAME } from "@/lib/seo";
import { SUPPORT_WHATSAPP } from "@/lib/site-config";
import { whatsappLink } from "@/lib/public-urls";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-logo text-white">
            <Store className="size-4.5" />
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight">{SITE_NAME}</span>
        </Link>
        {SUPPORT_WHATSAPP && (
          <a
            href={whatsappLink(SUPPORT_WHATSAPP, "Namaste, main apna vendor business list karwana chahta hu.")}
            className="rounded-full border px-3 py-1.5 text-sm font-medium hover:bg-muted"
          >
            Vendor हैं? जुड़ें
          </a>
        )}
      </div>
    </header>
  );
}
