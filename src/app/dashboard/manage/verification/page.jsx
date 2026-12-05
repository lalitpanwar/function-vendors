import { HardHat } from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { PageSection } from "@/components/shared/PageSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAllProfessionals } from "@/services/professional/get-all-professionals.service";
import { ProfessionalsTable } from "../professionals/ProfessionalsTable";
import { formatProfessionalRow } from "../professionals/format-professional";
import { requirePagePermission } from "@/lib/rbac";

// "Ready" = PENDING with every section filled in (call them to verify);
// "Incomplete" = PENDING but the professional is still filling it in.
const TABS = [
  {
    value: "READY",
    label: "Ready to verify",
    match: (row) => row.statusCode === "PENDING" && !row.isIncomplete,
    empty: "Profiles that are fully filled in and waiting for a verification call will show up here.",
  },
  {
    value: "INCOMPLETE",
    label: "Incomplete",
    match: (row) => row.isIncomplete,
    empty: "Professionals who haven't finished filling in their profile will show up here.",
  },
  {
    value: "ACTIVE",
    label: "Approved",
    match: (row) => row.statusCode === "ACTIVE",
    empty: "Approved professionals will show up here.",
  },
  {
    value: "REJECTED",
    label: "Rejected",
    match: (row) => row.statusCode === "REJECTED",
    empty: "Rejected professionals will show up here.",
  },
];

export default async function ProfessionalVerificationPage() {
  await requirePagePermission("VERIFY_PROFESSIONALS");

  const professionals = await getAllProfessionals();
  const rows = professionals.map(formatProfessionalRow);

  const rowsByStatus = Object.fromEntries(
    TABS.map(({ value, match }) => [value, rows.filter(match)])
  );

  return (
    <PageSection
      title="Professional Verification"
      description="Call professionals whose profiles are complete, follow up on incomplete ones, and see who's been approved or rejected."
    >
      <Tabs defaultValue="READY">
        <TabsList>
          {TABS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
              <span className="ml-1.5 rounded-full bg-muted-foreground/15 px-1.5 text-xs">
                {rowsByStatus[value].length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map(({ value, label, empty }) => (
          <TabsContent key={value} value={value}>
            {rowsByStatus[value].length === 0 ? (
              <EmptyState
                icon={<HardHat className="size-5" />}
                title={`No ${label.toLowerCase()} profiles`}
                description={empty}
              />
            ) : (
              <ProfessionalsTable data={rowsByStatus[value]} />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </PageSection>
  );
}
