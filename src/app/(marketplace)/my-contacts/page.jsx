import { Users, Zap } from "lucide-react";

import { auth } from "@/auth";
import { PageHero } from "@/components/marketplace/PageHero";
import { MarketplaceEmptyState } from "@/components/marketplace/MarketplaceEmptyState";
import { ContactedProfessionalCard } from "@/components/marketplace/ContactedProfessionalCard";
import { MyContactsLoginPrompt } from "@/components/marketplace/MyContactsLoginPrompt";
import { isCustomer } from "@/middleware/role";
import { getOwnContactHistory } from "@/services/marketplace/get-own-contact-history.service";
import { getOwnCreditStatus } from "@/services/marketplace/get-own-credit-status.service";
import { ROUTES } from "@/lib/routes";

export const metadata = {
  title: "My Contacts | Hathodi",
  robots: { index: false, follow: false },
};

function StatCard({ icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border bg-card p-5">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
        {icon}
      </span>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-display text-xl font-bold text-ink">{value}</p>
      </div>
    </div>
  );
}

export default async function MyContactsPage() {
  const session = await auth();
  const roles = session?.user?.roles ?? [];

  if (!session || !isCustomer(roles)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 sm:px-6">
        <MyContactsLoginPrompt />
      </div>
    );
  }

  const [history, creditStatus] = await Promise.all([
    getOwnContactHistory(session.user.phone),
    getOwnCreditStatus(session.user.phone),
  ]);

  return (
    <div>
      <PageHero title="My contacts" subtitle="Professionals whose contact details you've unlocked." />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard icon={<Users className="size-5" />} label="Professionals contacted" value={history.length} />
          <StatCard
            icon={<Zap className="size-5" />}
            label="Contacts left today"
            value={`${creditStatus.remaining} of ${creditStatus.limit}`}
          />
        </div>

        {history.length === 0 ? (
          <MarketplaceEmptyState
            title="No contacts yet"
            description="When you unlock a professional's number, they'll show up here."
            actionLabel="Find a professional"
            actionHref={ROUTES.marketplace.professionals}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {history.map((reveal) => (
              <ContactedProfessionalCard
                key={reveal.id}
                professional={reveal.professional}
                contactedOn={new Date(reveal.createdAt).toLocaleDateString("en-IN", {
                  year: "2-digit",
                  month: "short",
                  day: "numeric",
                })}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
