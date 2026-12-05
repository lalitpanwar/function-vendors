import Link from "next/link";

import { marketplaceNavigation } from "@/data/navigation/marketplace.navigation";
import { getFooterData } from "@/services/marketplace/get-footer-data.service";
import { ROUTES } from "@/lib/routes";
import { BrandLogo } from "./BrandLogo";
import { PROFESSIONAL_FOOTER } from "@/data/login-options";
import { getListMeHref, PROFESSIONAL_SIGNUP_ENABLED } from "@/lib/site-config";

function FooterColumn({ title, children }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul className="space-y-2">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }) {
  const external = /^https?:\/\//.test(href);
  const className = "text-sm text-white/65 transition-colors hover:text-white";

  if (external) {
    return (
      <li>
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
          {children}
        </a>
      </li>
    );
  }

  return (
    <li>
      {/* Footer links sit on every page; prefetching all of them was ~30
          background server renders per visit. Load on click. */}
      <Link href={href} prefetch={false} className="text-sm text-white/65 transition-colors hover:text-white">
        {children}
      </Link>
    </li>
  );
}

export default async function SiteFooter() {
  const { cities, professions } = await getFooterData();

  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <BrandLogo inverted />
            <p className="max-w-xs text-sm text-white/65">
              Verified local professionals near you. Find them, check them, and call them directly.
            </p>
          </div>

          <FooterColumn title="Explore">
            {marketplaceNavigation.map((item) => (
              <FooterLink key={item.href} href={item.href}>
                {item.title}
              </FooterLink>
            ))}
            <FooterLink href={ROUTES.marketplace.myContacts}>My Contacts</FooterLink>
          </FooterColumn>

          <FooterColumn title="Services">
            {professions.map((profession) => (
              <FooterLink key={profession.id} href={ROUTES.marketplace.professionPillar(profession.slug)}>
                {profession.name}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title="Popular Cities">
            {cities.map((city) => (
              <FooterLink key={city.id} href={ROUTES.marketplace.cityHub(city.slug)}>
                {city.name}
              </FooterLink>
            ))}
          </FooterColumn>

          {/* Professionals sign in or register here (the header's login is for customers). */}
          <FooterColumn title={PROFESSIONAL_FOOTER.heading}>
            <FooterLink href={ROUTES.auth.loginProfessional}>{PROFESSIONAL_FOOTER.login}</FooterLink>
            {PROFESSIONAL_SIGNUP_ENABLED ? (
              <FooterLink href={ROUTES.auth.loginProfessional}>{PROFESSIONAL_FOOTER.register}</FooterLink>
            ) : (
              // Sign-up is closed: the way in is to message the team (only shown if a number is set).
              getListMeHref() && <FooterLink href={getListMeHref()}>{PROFESSIONAL_FOOTER.getListed}</FooterLink>
            )}
          </FooterColumn>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm sm:flex-row">
          <p className="text-white/55">© {new Date().getFullYear()} Hathodi. Made in India.</p>
          <Link href={ROUTES.auth.loginOffice} prefetch={false} className="text-xs text-white/40 hover:text-white/70">
            Staff login
          </Link>
        </div>
      </div>
    </footer>
  );
}
