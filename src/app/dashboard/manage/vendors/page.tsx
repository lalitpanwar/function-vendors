import Link from "next/link";
import { Store } from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { PageSection } from "@/components/shared/PageSection";
import { Button } from "@/components/ui/button";
import { requireAccess } from "@/lib/access";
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
    name: vendor.name,
    category: CATEGORY_META[vendor.category].label,
    area: AREA_META[vendor.area].label,
    phone: vendor.phone,
    status: vendor.status,
    verified: vendor.verified,
    plan: vendor.plan,
    rates: vendor._count.prices,
    updated: vendor.updatedAt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    // Same rule as the server: approvers edit anything, others only their own not-yet-live vendors.
    canEdit: canApprove || (vendor.createdById === access.userId && vendor.status !== "APPROVED"),
  }));

  return (
    <PageSection
      title="Vendors"
      description={canApprove ? "Sab vendors. Pending wale approve karo." : "Sab vendors. Aap sirf apne pending ya rejected vendor edit kar sakte ho."}
    >
      {rows.length === 0 ? (
        <EmptyState
          icon={Store}
          title="Abhi koi vendor nahi"
          description="Pehla vendor add karo."
          action={
            <Button asChild>
              <Link href={ROUTES.manage.vendorNew}>Vendor add karo</Link>
            </Button>
          }
        />
      ) : (
        <VendorsTable data={rows} />
      )}
    </PageSection>
  );
}
