import { notFound, redirect } from "next/navigation";

import { PageHeader } from "@/components/shared/PageHeader";
import VendorForm from "@/components/vendors/VendorForm";
import type { VendorFormState } from "@/components/vendors/types";
import { cloudinaryUrl } from "@/lib/cloudinary-image";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { requireAccess } from "@/lib/access";
import { requirePagePermission } from "@/lib/rbac";
import { ROUTES } from "@/lib/routes";
import { findCatalogForUser } from "@/repositories/vendor/catalog.repository";
import { findVendorById } from "@/repositories/vendor/vendor.repository";

export const dynamic = "force-dynamic";

export default async function EditVendorPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePagePermission("MANAGE_VENDORS");
  const { id } = await params;

  const [access, vendor] = await Promise.all([requireAccess(), findVendorById(id)]);
  if (!vendor) notFound();

  const canApprove = access.can("APPROVE_VENDORS");
  // Same rule the Server Action enforces.
  if (!canApprove && !(vendor.createdById === access.userId && vendor.status !== "APPROVED")) {
    redirect(ROUTES.manage.vendors);
  }

  const catalog = await findCatalogForUser(access.userId, canApprove);
  // Items already on this vendor stay selectable even if hidden from the list since.
  const known = new Set(catalog.map((item) => item.id));
  for (const price of vendor.prices) {
    if (!known.has(price.catalogItemId)) {
      catalog.push({ id: price.catalogItemId, category: vendor.category, kind: price.catalogItem.kind, name: price.catalogItem.name, defaultUnit: price.unit, isApproved: true });
    }
  }

  const initial: VendorFormState = {
    name: vendor.name,
    category: vendor.category,
    phone: vendor.phone,
    whatsapp: vendor.whatsapp ?? "",
    sameWhatsapp: !vendor.whatsapp || vendor.whatsapp === vendor.phone,
    area: vendor.area,
    address: vendor.address ?? "",
    serviceArea: vendor.serviceArea as VendorFormState["serviceArea"],
    functions: vendor.functions,
    description: vendor.description ?? "",
    source: vendor.source ?? "",
    details: (vendor.details ?? {}) as Record<string, unknown>,
    prices: vendor.prices.map((price) => ({
      key: price.id,
      catalogItemId: price.catalogItemId,
      min: String(price.min),
      max: price.max == null ? "" : String(price.max),
      unit: price.unit,
      note: price.note ?? "",
    })),
    status: vendor.status,
    rejectionReason: vendor.rejectionReason ?? "",
    verified: vendor.verified,
    plan: vendor.plan,
    photos: vendor.photos,
    profilePhoto: vendor.profilePhoto,
  };

  const photoPreviews: Record<string, string> = {};
  for (const id of [...vendor.photos, ...(vendor.profilePhoto ? [vendor.profilePhoto] : [])]) {
    const url = cloudinaryUrl(id, "thumb");
    if (url) photoPreviews[id] = url;
  }

  return (
    <div className="space-y-6">
      <PageHeader title={vendor.name} description="Edit this vendor's details." />
      <VendorForm
        mode="edit"
        vendorId={vendor.id}
        initial={initial}
        catalog={catalog}
        canApprove={canApprove}
        canVerify={access.can("VERIFY_VENDORS")}
        listHref={ROUTES.manage.vendors}
        photoPreviews={photoPreviews}
        photosEnabled={isCloudinaryConfigured()}
      />
    </div>
  );
}
