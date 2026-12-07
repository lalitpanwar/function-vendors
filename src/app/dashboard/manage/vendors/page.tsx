import Link from "next/link";
import { Store } from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { PageSection } from "@/components/shared/PageSection";
import { Button } from "@/components/ui/button";
import { requireAccess } from "@/lib/access";
import { cloudinaryUrl } from "@/lib/cloudinary-image";
import { requirePagePermission } from "@/lib/rbac";
import { ROUTES } from "@/lib/routes";
import { AREA_META, CATEGORY_META } from "@/lib/taxonomy";
import { listVendors } from "@/repositories/vendor/vendor.repository";
import { VendorsTable, type VendorRow } from "./VendorsTable";

export const dynamic = "force-dynamic";

export default async function VendorsPage() {
  await requirePagePermission("MANAGE_VENDORS");
  const access = await requireAccess();
  const canApprove = access.can("APPROVE_VENDORS");

  const vendors = await listVendors();
  const rows: VendorRow[] = vendors.map((vendor) => ({
    id: vendor.id,
    slug: vendor.slug,
    name: vendor.name,
    category: CATEGORY_META[vendor.category].label,
    area: AREA_META[vendor.area].label,
    phone: vendor.phone,
    status: vendor.status,
    verified: vendor.verified,
    plan: vendor.plan,
    rates: vendor._count.prices,
    cover: cloudinaryUrl(vendor.photos[0] ?? vendor.profilePhoto, "card"),
    thumb: cloudinaryUrl(vendor.photos[0] ?? vendor.profilePhoto, "thumb"),
    photoCount: vendor.photos.length + (vendor.profilePhoto ? 1 : 0),
    updated: vendor.updatedAt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    // Same rule as the server: approvers edit anything, others only their own not-yet-live vendors.
    canEdit: canApprove || (vendor.createdById === access.userId && vendor.status !== "APPROVED"),
  }));

  return (
    <PageSection
      title="Vendors"
      action={
        <Button asChild variant="outline">
          <Link href={`${ROUTES.manage.vendors}/import`}>Import from Excel</Link>
        </Button>
      }
      description={canApprove ? "All vendors. Review and approve the pending ones." : "All vendors. You can edit only your own pending or rejected vendors."}
    >
      {rows.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No vendors yet"
          description="Add the first vendor."
          action={
            <Button asChild>
              <Link href={ROUTES.manage.vendorNew}>Add vendor</Link>
            </Button>
          }
        />
      ) : (
        <VendorsTable data={rows} canApprove={canApprove} canVerify={access.can("VERIFY_VENDORS")} />
      )}
    </PageSection>
  );
}
