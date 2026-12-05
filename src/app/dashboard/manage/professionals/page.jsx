import { PageSection } from "@/components/shared/PageSection";
import { EmptyState } from "@/components/shared/EmptyState";
import { getAllProfessionals } from "@/services/professional/get-all-professionals.service";
import { HardHat } from "lucide-react";
import { ProfessionalsTable } from "./ProfessionalsTable";
import { formatProfessionalRow } from "./format-professional";
import { AddProfessionalDialog } from "@/components/professionals/AddProfessionalDialog";
import { requirePagePermission } from "@/lib/rbac";

export default async function ProfessionalsPage() {
  await requirePagePermission("MANAGE_PROFESSIONALS");

  const professionals = await getAllProfessionals();
  const rows = professionals.map(formatProfessionalRow);

  return (
    <PageSection
      title="Professionals"
      description="Manage karigar profiles"
      action={<AddProfessionalDialog />}
    >
      {professionals.length === 0 ? (
        <EmptyState
          icon={<HardHat className="size-5" />}
          title="No professionals found"
          description="Professionals you add will show up here."
        />
      ) : (
        <ProfessionalsTable data={rows} />
      )}
    </PageSection>
  );
}
