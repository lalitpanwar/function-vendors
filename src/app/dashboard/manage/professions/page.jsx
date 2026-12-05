import { PageSection } from "@/components/shared/PageSection";
import { getProfessionPickerData } from "@/services/master/get-picker-data.service";
import { ProfessionsManager } from "@/components/locations/ProfessionsManager";
import { requirePagePermission } from "@/lib/rbac";

export default async function ProfessionsCatalogPage() {
  await requirePagePermission("MANAGE_CATALOG");

  const professions = await getProfessionPickerData();

  return (
    <PageSection
      title="Professions & Services"
      description={`The trade + service catalog professionals pick from. ${professions.length} profession(s) total.`}
    >
      <ProfessionsManager professions={professions} />
    </PageSection>
  );
}
