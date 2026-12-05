import { History } from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { PageSection } from "@/components/shared/PageSection";
import { ActivityList, type ActivityItem } from "@/components/vendors/ActivityList";
import { requireAccess } from "@/lib/access";
import { requirePagePermission } from "@/lib/rbac";
import { listActivity, type ActivityChange } from "@/repositories/vendor/activity.repository";

export const dynamic = "force-dynamic";
export const metadata = { title: "Change log" };

export default async function ActivityPage() {
  await requirePagePermission("MANAGE_VENDORS");
  const access = await requireAccess();
  const canSeeAll = access.can("APPROVE_VENDORS");

  const rows = await listActivity({ actorId: canSeeAll ? undefined : access.userId, take: 300 });
  const items: ActivityItem[] = rows.map((row) => ({
    id: row.id,
    vendorId: row.vendorId,
    vendorName: row.vendorName,
    actorName: row.actorName,
    action: row.action,
    summary: row.summary,
    changes: (row.changes ?? []) as unknown as ActivityChange[],
    createdAt: row.createdAt,
  }));

  return (
    <PageSection
      title="Change log"
      description={canSeeAll ? "Who changed what on vendor listings, and when. Latest 300 changes." : "Your own changes to vendor listings. Latest 300."}
    >
      {items.length === 0 ? (
        <EmptyState icon={History} title="No changes yet" description="Adding, editing, approving or verifying a vendor will show up here." />
      ) : (
        <ActivityList items={items} />
      )}
    </PageSection>
  );
}
