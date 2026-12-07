import { PageSection } from "@/components/shared/PageSection";
import { requirePagePermission } from "@/lib/rbac";
import { requireAccess } from "@/lib/access";
import { ImportForm } from "./ImportForm";

export const dynamic = "force-dynamic";

export default async function ImportVendorsPage() {
  await requirePagePermission("MANAGE_VENDORS");
  const access = await requireAccess();

  return (
    <PageSection title="Import vendors" description="Fill the Excel template, check it here, then import. Photos are added afterwards from each vendor.">
      <ImportForm canPublish={access.can("APPROVE_VENDORS")} />
    </PageSection>
  );
}
