import { MessageSquareText } from "lucide-react";

import { PageSection } from "@/components/shared/PageSection";
import { EmptyState } from "@/components/shared/EmptyState";
import { getReviewsForModeration } from "@/services/review/professional-review.service";
import { ReviewsModerationList } from "./ReviewsModerationList";
import { requirePagePermission } from "@/lib/rbac";

export const metadata = { title: "Reviews | Hathodi Admin" };

export default async function ReviewsPage() {
  await requirePagePermission("APPROVE_REVIEWS");

  const reviews = await getReviewsForModeration();

  const rows = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    review: r.review,
    visible: r.isApproved,
    createdAt: new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    customerName: r.user?.name || "Customer",
    customerPhone: r.user?.phone ?? null,
    professionalId: r.professional.id,
    professionalName: r.professional.user?.name || "Unnamed",
    professionalCode: r.professional.professionalCode,
  }));

  return (
    <PageSection
      title="Reviews"
      description="Customer reviews wait here until approved. Only approved reviews show on a profile and count toward the rating. Hide one that's abusive or fake."
    >
      {rows.length === 0 ? (
        <EmptyState
          icon={<MessageSquareText className="size-5" />}
          title="No reviews yet"
          description="Reviews customers leave after contacting a professional will show up here."
        />
      ) : (
        <ReviewsModerationList rows={rows} />
      )}
    </PageSection>
  );
}
