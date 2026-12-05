import { History } from "lucide-react";

import { PageSection } from "@/components/shared/PageSection";
import { EmptyState } from "@/components/shared/EmptyState";
import { requirePagePermission } from "@/lib/rbac";
import { getActivityAction } from "@/data/professional-activity";
import { getRecentActivity } from "@/services/professional/professional-activity.service";
import { ActivityTable } from "./ActivityTable";

export const metadata = { title: "Activity Log | Hathodi Admin" };

const LOG_DAYS = 90;

export default async function ActivityLogPage() {
  await requirePagePermission("VIEW_ACTIVITY_LOG");

  const activity = await getRecentActivity({ take: 1000, days: LOG_DAYS });

  const rows = activity.map((a) => ({
    id: a.id,
    createdAtRaw: a.createdAt,
    actorName: a.actorName || "Unknown",
    actorType: a.actorType,
    action: getActivityAction(a.action).label,
    summary: a.summary,
    professionalId: a.professional.id,
    professional: `${a.professional.user?.name || "Unnamed"} ${a.professional.professionalCode}`,
    professionalName: a.professional.user?.name || "Unnamed",
    professionalCode: a.professional.professionalCode,
  }));

  return (
    <PageSection
      title="Activity Log"
      description={`Who changed what on professional profiles — staff and the professionals themselves. Last ${LOG_DAYS} days.`}
    >
      {rows.length === 0 ? (
        <EmptyState
          icon={<History className="size-5" />}
          title="No activity yet"
          description="Every profile create, edit, verification and status change will be listed here."
        />
      ) : (
        <ActivityTable data={rows} />
      )}
    </PageSection>
  );
}
