import { preconnect } from "react-dom";
import { auth } from "@/auth";
import SiteShell from "@/components/layout/site/SiteShell";
import { isCustomer } from "@/middleware/role";
import { getOwnCreditStatus } from "@/services/marketplace/get-own-credit-status.service";

export default async function PublicLayout({ children }) {
  // Professional photos and gallery come from Cloudinary — open that
  // connection (DNS + TLS) while the page is still being built, so the first
  // photo doesn't pay for it.
  preconnect("https://res.cloudinary.com", { crossOrigin: "anonymous" });

  const session = await auth();
  const isCustomerLoggedIn = isCustomer(session?.user?.roles ?? []);
  const creditStatus = isCustomerLoggedIn ? await getOwnCreditStatus(session.user.phone) : null;

  return (
    <SiteShell
      isCustomerLoggedIn={isCustomerLoggedIn}
      customerName={isCustomerLoggedIn ? session?.user?.name : null}
      creditStatus={creditStatus}
    >
      {children}
    </SiteShell>
  );
}
