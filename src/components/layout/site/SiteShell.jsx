import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import MarketplaceThemeScope from "./MarketplaceThemeScope";

export default function SiteShell({ children, isCustomerLoggedIn = false, customerName = null, creditStatus = null }) {
  return (
    <div className="theme-marketplace flex min-h-screen flex-col bg-background text-foreground">
      <MarketplaceThemeScope />
      <SiteHeader isCustomerLoggedIn={isCustomerLoggedIn} customerName={customerName} creditStatus={creditStatus} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
