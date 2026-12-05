import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";

/** The public site is light-only; .public-site (globals.css) owns its page colour and palette. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="public-site flex flex-1 flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
