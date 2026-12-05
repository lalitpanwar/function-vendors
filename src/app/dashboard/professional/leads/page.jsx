import { Inbox, Phone } from "lucide-react";

import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { PageSection, EmptyState, StatusBadge } from "@/components/shared";
import { formatLeadRow } from "@/lib/format-lead";
import { getT } from "@/lib/i18n/server";
import { findProfessionalByUserId } from "@/repositories/professional/professional.repository";
import { getOwnLeads } from "@/services/lead/get-own-leads.service";
import { ROUTES } from "@/lib/routes";

export default async function ProfessionalLeadsPage() {
  const session = await auth();

  const own = await findProfessionalByUserId(session.user.id);
  if (!own) {
    redirect(ROUTES.auth.loginProfessional);
  }

  const [leads, t] = await Promise.all([getOwnLeads(own.id), getT()]);
  const rows = leads.map(formatLeadRow);

  return (
    <PageSection title={t("leads.title")} description={t("leads.description")}>
      {rows.length === 0 ? (
        <EmptyState
          icon={<Inbox className="size-5" />}
          title={t("leads.empty")}
          description={t("leads.emptyDesc")}
        />
      ) : (
        <div className="divide-y">
          {rows.map((row) => (
            <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">{row.customerName}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone className="size-3" />
                  {row.customerPhone ? (
                    <a href={`tel:${row.customerPhone}`} className="hover:underline">
                      {row.customerPhone}
                    </a>
                  ) : (
                    "-"
                  )}{" "}
                  · {row.profession} — {row.service}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{row.createdAt}</span>
                <StatusBadge status={row.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </PageSection>
  );
}
