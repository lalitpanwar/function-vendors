import Link from "next/link";
import { Store } from "lucide-react";

import { btn } from "@/components/public/ui";
import { SITE_NAME } from "@/lib/seo";

const links = [
  { href: "/", label: "होम" },
  { href: "/#categories", label: "कैटेगरी" },
  { href: "/#areas", label: "इलाके" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-md bg-[#1565c0] text-white">
            <Store className="size-5" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-ink">{SITE_NAME}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-md px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-accent hover:text-primary">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/vendor-join" className={`${btn.base} ${btn.outline} h-10 px-4 text-sm`}>
            वेंडर बनें
          </Link>
        </div>
      </div>
    </header>
  );
}
