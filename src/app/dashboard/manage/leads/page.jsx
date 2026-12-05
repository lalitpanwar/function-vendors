import { Inbox } from "lucide-react";

import { PageSection } from "@/components/shared/PageSection";
import { EmptyState } from "@/components/shared/EmptyState";
import { getAllLeads } from "@/services/lead/get-all-leads.service";
import { LeadsTable } from "./LeadsTable";
import { formatLeadRow } from "@/lib/format-lead";

export default async function LeadsPage() {
  const leads = await getAllLeads();
  const rows = leads.map(formatLeadRow);

  return (
    <PageSection title="Leads" description="Customer call/callback requests sent to professionals.">
      {rows.length === 0 ? (
        <EmptyState
          icon={<Inbox className="size-5" />}
          title="No leads yet"
          description="Leads customers send to professionals will show up here."
        />
      ) : (
        <LeadsTable data={rows} />
      )}
    </PageSection>
  );
}
