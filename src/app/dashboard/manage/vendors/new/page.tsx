import { PageHeader } from "@/components/shared/PageHeader";
import VendorForm from "@/components/vendors/VendorForm";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { requireAccess } from "@/lib/access";
import { requirePagePermission } from "@/lib/rbac";
import { ROUTES } from "@/lib/routes";
import { findCatalogForUser } from "@/repositories/vendor/catalog.repository";

export const dynamic = "force-dynamic";

export default async function NewVendorPage() {
  await requirePagePermission("MANAGE_VENDORS");
  const access = await requireAccess();
  const canApprove = access.can("APPROVE_VENDORS");
  const catalog = await findCatalogForUser(access.userId, canApprove);

  return (
    <div className="space-y-6">
      <PageHeader title="Naya vendor" description="Vendor ki jaankari bharo. Category chunte hi uske hisaab se services aur products aayenge." />
      <VendorForm
        mode="create"
        catalog={catalog}
        canApprove={canApprove}
        canVerify={access.can("VERIFY_VENDORS")}
        listHref={ROUTES.manage.vendors}
        photosEnabled={isCloudinaryConfigured()}
      />
    </div>
  );
}
