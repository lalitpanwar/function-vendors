import { PageSection } from "@/components/shared/PageSection";
import { getLocationPickerData } from "@/services/master/get-picker-data.service";
import { LocationsManager } from "@/components/locations/LocationsManager";
import { requirePagePermission } from "@/lib/rbac";

export default async function LocationsPage() {
  await requirePagePermission("MANAGE_LOCATIONS");

  const locationData = await getLocationPickerData();

  return (
    <PageSection
      title="Locations"
      description="States and cities are fixed reference data. Add localities as you need them."
    >
      <LocationsManager locationData={locationData} />
    </PageSection>
  );
}
