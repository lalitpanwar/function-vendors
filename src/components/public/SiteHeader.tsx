import Link from "next/link";
import { Store } from "lucide-react";

import { MobileMenu } from "@/components/public/MobileMenu";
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
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-white">
            <Store className="size-5" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-ink">{SITE_NAME}</span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border bg-[#fafafa] p-1 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-full px-4 py-1.5 text-sm font-semibold text-[#374151] transition-colors hover:bg-white hover:text-primary">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/vendor-join" className={`${btn.base} bg-ink text-white hover:bg-black h-10 px-4 text-sm`}>
            वेंडर बनें
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
